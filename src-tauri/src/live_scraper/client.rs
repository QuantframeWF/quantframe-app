use crate::{
    emit_error,
    enums::*,
    live_scraper::{enums::Recovery, modules::*},
    notify_gui, play_sound, send_event, track_event,
    types::UIEvent,
    utils::{modules::states, OrderListExt},
};
use qf_api::enums::app_events::ApplicationEvent as EventType;
use std::{
    sync::{
        atomic::{AtomicBool, AtomicU64, Ordering},
        Arc, Mutex, OnceLock,
    },
    time::{Duration, Instant},
};
use utils::{get_location, info, warning, LogLevel, LoggerOptions};
use crate::live_scraper::types::{backoff::MAX_FAILURES, Backoff};

// ---------------------------------------------------------------- error recovery
// A warframe.market hiccup (a 500, a dropped connection) used to stop the whole scraper.
// Errors that can't fix themselves (login, bad data) still stop it; server and connection
// errors now back off 5 s, 10 s, 20 s ... up to 5 min and stop after MAX_FAILURES in a row.
// Errors that were only warnings (an order already gone, a full order list) still are.

pub fn error_kind(err_type: &str) -> ErrorKind {
    match err_type {
        "ParsingError" | "InvalidType" | "Unauthorized" | "InvalidCredentials" | "Forbidden" => {
            ErrorKind::Fatal
        }
        "InternalServerError"
        | "BadRequest"
        | "Unknown"
        | ""
        | "RequestError"
        | "EndOfFile"
        | "TooManyRequests" => ErrorKind::Transient,
        _ => ErrorKind::Ignore,
    }
}

#[derive(Debug)]
pub struct LiveScraperState {
    pub is_running: Arc<AtomicBool>,
    pub just_started: Arc<AtomicBool>,
    started_at: Mutex<Option<Instant>>,
    generation: Arc<AtomicU64>,
    item_module: OnceLock<Arc<ItemModule>>,
    riven_module: OnceLock<Arc<RivenModule>>,
}

impl LiveScraperState {
    pub fn new() -> Arc<Self> {
        Arc::new(Self {
            is_running: Arc::new(AtomicBool::new(false)),
            just_started: Arc::new(AtomicBool::new(true)),
            started_at: Mutex::new(None),
            generation: Arc::new(AtomicU64::new(0)),
            item_module: OnceLock::new(),
            riven_module: OnceLock::new(),
        })
    }

    fn init_modules(self: &Arc<Self>) {
        self.item_module
            .get_or_init(|| ItemModule::new(self.clone()));
        self.riven_module
            .get_or_init(|| RivenModule::new(self.clone()));
    }

    pub fn start(self: &Arc<Self>) {
        let settings = states::get_settings().expect("Settings not initialized");
        let app = states::app_state().expect("App state not initialized");

        if self.is_running.swap(true, Ordering::SeqCst) {
            warning(
                "LiveScraper:Start",
                "Live Scraper is already running",
                &LoggerOptions::default(),
            );
            return;
        }
        self.just_started.store(true, Ordering::SeqCst);
        *self.started_at.lock().unwrap() = Some(Instant::now());
        info(
            "LiveScraper:Start",
            format!("Live Scraper started. Elapsed: {}", self.elapsed()),
            &LoggerOptions::default(),
        );
        if settings.live_scraper.general.stock_mode == StockMode::All
            || settings.live_scraper.general.stock_mode == StockMode::Item
        {
            match app.wfm_client.order().cache_orders_mut().apply_trade_info() {
                Ok(_) => {}
                Err(e) => {
                    e.with_location(get_location!()).log("live_scraper.log");
                }
            }
        }
        self.init_modules();
        let is_running = Arc::clone(&self.is_running);
        let just_started = Arc::clone(&self.just_started);
        let generation = Arc::clone(&self.generation);
        // Bumping on every start invalidates any loop left over from a previous run.
        let my_generation = generation.fetch_add(1, Ordering::SeqCst) + 1;
        let this = self.clone();
        tauri::async_runtime::spawn({
            async move {
                // Start Riven last update timer
                let riven_interval = settings.live_scraper.rivens.general.update_interval as u64;
                let mut last_riven_update = Instant::now()
                    .checked_sub(Duration::from_secs(riven_interval * 2))
                    .unwrap_or(Instant::now());

                let mut riven_message_active = false;
                let mut item_backoff = Backoff::default();
                let mut riven_backoff = Backoff::default();
                while is_running.load(Ordering::SeqCst)
                    && generation.load(Ordering::SeqCst) == my_generation
                {
                    let app = states::app_state().expect("App state not initialized");
                    // let wfm_client = app.wfm_client;
                    // println!("{}", wfm_client.order().cache_orders());
                    if matches!(
                        app.settings.live_scraper.general.stock_mode,
                        StockMode::Riven | StockMode::All
                    ) {
                        // Check Time
                        let time_elapsed = last_riven_update.elapsed();
                        if time_elapsed > Duration::from_secs(riven_interval)
                            && riven_backoff.ready()
                        {
                            last_riven_update = Instant::now();
                            match this.riven().check().await {
                                Ok(_) => riven_backoff.ok(),
                                Err(e) => {
                                    let err_type = e
                                        .properties
                                        .get_property_value("type", "Unknown".to_string());
                                    e.clone()
                                        .with_location(get_location!())
                                        .log("live_scraper_riven.log");
                                    let decision = match e.log_level {
                                        LogLevel::Critical | LogLevel::Error => {
                                            match error_kind(&err_type) {
                                                ErrorKind::Fatal => Recovery::Stop,
                                                _ => riven_backoff.fail(),
                                            }
                                        }
                                        _ => Recovery::Retry(0),
                                    };
                                    if let Recovery::Retry(secs @ 1..) = decision {
                                        warning(
                                            "LiveScraper:Recover",
                                            format!(
                                                "Riven check failed ({}), retry {} of {} in {}s",
                                                err_type,
                                                riven_backoff.failures,
                                                MAX_FAILURES,
                                                secs
                                            ),
                                            &LoggerOptions::default(),
                                        );
                                        send_event!(
                                            UIEvent::SendLiveScraperMessage,
                                            json!({"i18nKey": "recovering", "values": json!({"what": "Riven", "error": err_type, "seconds": secs, "attempt": riven_backoff.failures, "max": MAX_FAILURES})})
                                        );
                                        riven_message_active = true;
                                    }
                                    match decision {
                                        Recovery::Stop => {
                                            // Stop the live scraper
                                            info(
                                                "LiveScraper:Stop",
                                                format!(
                                                    "Live Scraper stopped due to error. Elapsed: {}",
                                                    this.elapsed()
                                                ),
                                                &LoggerOptions::default(),
                                            );
                                            track_event!(
                                                EventType::LiveScraperError,
                                                [
                                                    ("success", "false".to_string()),
                                                    ("error_type", err_type),
                                                    ("type", "riven".to_string()),
                                                    ("log_level", format!("{:?}", e.log_level)),
                                                    ("elapsed_seconds", this.elapsed().to_string()),
                                                ]
                                            );
                                            is_running.store(false, Ordering::SeqCst);
                                            play_sound!("windows_xp_error.mp3", 1.0);
                                            emit_error!(e);
                                        }
                                        Recovery::Retry(_) => {}
                                    }
                                }
                            }
                        } else if riven_backoff.ready() {
                            send_event!(
                                UIEvent::SendLiveScraperMessage,
                                json!({"i18nKey": "riven.cooldown", "values": json!({"seconds": riven_interval.saturating_sub(time_elapsed.as_secs())})})
                            );
                            riven_message_active = true;
                        }
                    } else if riven_message_active {
                        // Rivens no longer included: retract the cooldown text so it does not linger on the UI.
                        send_event!(
                            UIEvent::SendLiveScraperMessage,
                            json!({"i18nKey": "", "values": json!({})})
                        );
                        riven_message_active = false;
                    }

                    if matches!(
                        app.settings.live_scraper.general.stock_mode,
                        StockMode::Item | StockMode::All
                    ) {
                        if item_backoff.ready() {
                            match this.item().check().await {
                                Ok(_) => item_backoff.ok(),
                                Err(mut e) => {
                                    let err_type =
                                        e.properties.get_property_value("type", String::new());

                                    let decision = match error_kind(&err_type) {
                                        ErrorKind::Fatal => Recovery::Stop,
                                        ErrorKind::Transient => item_backoff.fail(),
                                        ErrorKind::Ignore => Recovery::Retry(0),
                                    };
                                    e.log_level = match decision {
                                        Recovery::Stop => LogLevel::Critical,
                                        Recovery::Retry(_) => LogLevel::Warning,
                                    };

                                    e.clone()
                                        .with_location(get_location!())
                                        .log("live_scraper_item.log");

                                    if let Recovery::Retry(secs @ 1..) = decision {
                                        warning(
                                            "LiveScraper:Recover",
                                            format!(
                                                "Item check failed ({}), retry {} of {} in {}s",
                                                err_type, item_backoff.failures, MAX_FAILURES, secs
                                            ),
                                            &LoggerOptions::default(),
                                        );
                                        send_event!(
                                            UIEvent::SendLiveScraperMessage,
                                            json!({"i18nKey": "recovering", "values": json!({"what": "Item", "error": err_type, "seconds": secs, "attempt": item_backoff.failures, "max": MAX_FAILURES})})
                                        );
                                    }

                                    if matches!(e.log_level, LogLevel::Critical | LogLevel::Error) {
                                        notify_gui!(
                                            "app_error",
                                            e.log_level.to_color(),
                                            "error",
                                            json!(e),
                                            json!({ "autoClose": false })
                                        );
                                        info(
                                            "LiveScraper:Stop",
                                            format!(
                                                "Live Scraper stopped due to error. Elapsed: {}",
                                                this.elapsed()
                                            ),
                                            &LoggerOptions::default(),
                                        );
                                        track_event!(
                                            EventType::LiveScraperError,
                                            [
                                                ("success", "false".to_string()),
                                                ("error_type", err_type),
                                                ("type", "item".to_string()),
                                                ("log_level", format!("{:?}", e.log_level)),
                                                ("elapsed_seconds", this.elapsed().to_string()),
                                            ]
                                        );
                                        is_running.store(false, Ordering::SeqCst);
                                        play_sound!("windows_xp_error.mp3", 1.0);
                                        emit_error!(e);
                                    }
                                }
                            }
                        }
                    }
                    tokio::time::sleep(tokio::time::Duration::from_secs(1)).await;
                    just_started.store(false, Ordering::SeqCst);
                }
            }
        });
    }

    pub fn stop(&self) {
        info(
            "LiveScraper:Stop",
            format!("Live Scraper stopped. Elapsed: {}", self.elapsed()),
            &LoggerOptions::default(),
        );
        track_event!(
            EventType::LiveScraperStop,
            [
                ("success", "true".to_string()),
                ("elapsed_seconds", self.elapsed().to_string()),
            ]
        );
        *self.started_at.lock().unwrap() = None;
        self.is_running.store(false, Ordering::SeqCst);
        // Drop any stale scraper message (e.g. "riven cooldown") so it does not linger after stopping.
        send_event!(
            UIEvent::SendLiveScraperMessage,
            json!({"i18nKey": "", "values": json!({})})
        );
    }

    pub fn is_running(&self) -> bool {
        self.is_running.load(Ordering::SeqCst)
    }

    pub fn just_started(&self) -> bool {
        self.just_started.load(Ordering::SeqCst)
    }

    pub fn elapsed(&self) -> u64 {
        let started_at = self.started_at.lock().map(|g| *g).unwrap_or(None);
        let total_secs = match started_at {
            Some(start) => start.elapsed().as_secs(),
            None => 0,
        };
        total_secs
    }

    pub fn item(&self) -> Arc<ItemModule> {
        self.item_module
            .get()
            .expect("Item module not initialized")
            .clone()
    }

    pub fn riven(&self) -> Arc<RivenModule> {
        self.riven_module
            .get()
            .expect("Riven module not initialized")
            .clone()
    }
}
