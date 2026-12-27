use std::sync::Mutex;

use tauri::Manager;
use utils::{info, DetectionStatus, Error, FileWatcher, LineEntry, LineHandler, LoggerOptions};

use crate::{app::AppState, APP};

#[derive(Clone)]
pub struct OnLanguageEvent {
    watcher: FileWatcher,
}

impl OnLanguageEvent {
    pub fn new(watcher: FileWatcher) -> Self {
        let this = Self { watcher };
        // Watcher starts at EOF, so scan the existing log for the launch language line.
        if let Some(line) = this.watcher.find_line("Using language:") {
            this.track_language(&line);
        }
        this
    }

    fn track_language(&self, line: &str) -> bool {
        let Some(language) = extract_language(line) else {
            return false;
        };
        if let Some(app) = APP.get() {
            let state = app.state::<Mutex<AppState>>();
            if let Ok(mut app) = state.lock() {
                app.game_language = Some(language.to_string());
            };
        }
        info(
            "OnLanguageEvent",
            &format!("OnLanguageEvent: Using language {}", language),
            &LoggerOptions::default(),
        );
        true
    }
}

pub fn extract_language(line: &str) -> Option<&str> {
    let language = line.split_once("Using language:")?.1.trim();
    let language = language.trim_start_matches('_');
    (!language.is_empty()).then_some(language)
}

impl LineHandler for OnLanguageEvent {
    fn process_line(&mut self, entry: &LineEntry) -> Result<(bool, DetectionStatus), Error> {
        self.track_language(&entry.line);
        Ok((false, DetectionStatus::None))
    }
}
