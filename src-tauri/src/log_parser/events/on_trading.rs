use std::{collections::HashMap, sync::Mutex};

use crate::{
    app::Settings,
    enums::TradeItemType,
    handlers::{
        handle_item, handle_riven_by_name, handle_transaction, handle_wish_list, is_wish_list_item,
    },
    helper::get_or_create_window,
    log_parser::*,
    notify_gui, send_event, track_event,
    types::*,
    utils::{modules::states, SubTypeExt},
};
use entity::enums::TransactionType;
use qf_api::enums::app_events::ApplicationEvent as EventType;
use serde_json::json;
use tauri::{Emitter, Listener};
use utils::*;
use wf_market::enums::OrderType;
//----------------------------
//         CORE STATE
//----------------------------

pub static COMPONENT: Mutex<String> = Mutex::new(String::new());
pub static ENABLED_LOGGING: Mutex<bool> = Mutex::new(true);

pub fn enable_logging(state: bool) {
    *ENABLED_LOGGING.lock().unwrap() = state;
}

fn get_component(component: &str) -> String {
    format!("{}:{}", COMPONENT.lock().unwrap().as_str(), component)
}

//----------------------------
//         TRADE EVENT STRUCT
//----------------------------

pub struct OnTradeEvent {
    detection: TradeDetection,
    logs: Vec<LineEntry>,
    current_trade: PlayerTrade,
    operations: OperationSet,
    watcher: FileWatcher,
    logger: ZipLogger,
}

//----------------------------
//         INITIALIZATION
//----------------------------

impl OnTradeEvent {
    pub fn new(base_component: &str, watcher: FileWatcher) -> Self {
        let detections = DETECTIONS.get().unwrap();
        delete_log("trade.log").ok();

        *COMPONENT.lock().unwrap() = format!("{}:OnTradeEvent", base_component);

        Self {
            detection: detections.get("en").unwrap().clone(),
            logs: Vec::new(),
            current_trade: PlayerTrade::default(),
            operations: OperationSet::new(),
            watcher,
            logger: ZipLogger::new(),
        }
    }

    pub fn reset(&mut self) {
        self.logs.clear();
        self.current_trade = PlayerTrade::default();
        self.operations = OperationSet::new();
    }
}

//----------------------------
//         LOGGING HELPERS
//----------------------------

impl OnTradeEvent {
    fn log_trade_summary(&self) {
        self.logger
            .add_log(format!("Type: {}", self.current_trade.trade_type.display()));
        self.logger
            .add_log(format!("Platinum: {}", self.current_trade.platinum));
        self.logger
            .add_log(format!("Credits: {}", self.current_trade.credits));
    }

    fn log_trade_items(&self) {
        self.logger.add_log("Offered Items:");
        for item in &self.current_trade.offered_items {
            self.logger.add_log(format!(" - {}", item));
        }

        self.logger.add_log("Received Items:");
        for item in &self.current_trade.received_items {
            self.logger.add_log(format!(" - {}", item));
        }
    }
    fn create_log_file(&self) -> Result<(), Error> {
        let timestamp = chrono::Local::now()
            .with_timezone(&chrono::Utc)
            .format("%Y_%m_%d_%H_%M_%S")
            .to_string();
        let log_start = self.logs.first().cloned().unwrap_or_default();
        let log_end = self.logs.last().cloned().unwrap_or_default();
        let raw_logs = self
            .watcher
            .get_cached_lines_between(log_start.index.saturating_sub(5), log_end.index + 5);
        self.logger.create_file(
            "RawEELogs.txt",
            format!("{}", json!(raw_logs).to_string()).as_bytes(),
        );
        self.logger.finalize(format!("{}_TRADE.zip", timestamp))?;
        Ok(())
    }
}

//----------------------------
//         TRADE LIFECYCLE
//----------------------------

impl OnTradeEvent {
    pub fn trade_accepted(&mut self) -> Result<(), Error> {
        self.logger.add_log("Finalize Trade");

        self.current_trade.finalize_trade();
        self.log_trade_summary();

        self.current_trade.finalize_items();
        self.log_trade_items();

        let settings = states::get_settings()?.clone();

        let (trade_type, order_type) = match self.current_trade.trade_type {
            TradeClassification::Sale => (TradeClassification::Purchase, OrderType::Sell),
            TradeClassification::Purchase => (TradeClassification::Sale, OrderType::Buy),
            _ => return Ok(()),
        };

        self.logger.add_log("Switching to mode: Processing Trade");

        self.spawn_trade_processor(settings, trade_type, order_type);

        Ok(())
    }
}

//----------------------------
//         ITEM HANDLING
//----------------------------

impl OnTradeEvent {
    pub fn add_item(&mut self, item: TradeItem, status: &DetectionStatus) {
        let (items, id) = if self.operations.has("Receiving") {
            (&mut self.current_trade.received_items, "Received")
        } else {
            (&mut self.current_trade.offered_items, "Offered")
        };

        if let Some(existing) = items
            .iter_mut()
            .find(|i| i.unique_name == item.unique_name && i.sub_type == item.sub_type)
        {
            existing.quantity += item.quantity;
            self.logger
                .add_log(format!("Updating item in {} items", id));
            self.logger.add_log(format!(
                "       Quantity: {} -> {} | Status: {:?}",
                existing, item, status
            ));
            return;
        }

        self.logger.add_log(format!("Adding item to {} items", id));
        self.logger
            .add_log(format!("       {item} | Status: {:?}", status));
        items.push(item);
    }
}

//----------------------------
//         LOG PARSING ENGINE
//----------------------------

impl OnTradeEvent {
    pub fn start_process_logs(&mut self) {
        let lines = self.logs.clone();
        self.logger.add_log("");

        let advance = |status: DetectionStatus| {
            if status.is_combined() {
                2
            } else {
                1
            }
        };

        let mut i = 0;

        while i < lines.len() {
            let line = lines[i].line.clone();
            let next_line = lines.get(i + 1).map(|l| l.line.clone()).unwrap_or_default();

            let (player_name, status) = self.detection.is_offer_line(&line, &next_line, &[]);

            if status.is_found() && status != DetectionStatus::PreviousLine {
                self.operations.add("Receiving");
                self.current_trade.player_name = player_name;
                i += advance(status);
                continue;
            }

            let (status, item) = TradeItem::from_string(&line, &next_line, &self.detection, &[]);

            if status.is_found() {
                self.add_item(item, &status);
            } else if !line.is_empty() {
                // Unmatched lines previously vanished silently. Log them so trade zips
                // show why an item was skipped (icon prefixes, rank parsing, cache misses).
                self.logger.add_log(format!(
                    "Item not matched: '{}' | Line status: {:?} | Item: {}",
                    line, status, item
                ));
            }

            i += advance(status);
        }
    }
}

//----------------------------
//         TRADE PROCESSING PIPELINE
//----------------------------

impl OnTradeEvent {
    fn spawn_trade_processor(
        &self,
        settings: Settings,
        trade_type: TradeClassification,
        order_type: OrderType,
    ) {
        let trade = self.current_trade.clone();
        let logger = self.logger.clone();
        let logs = self.logs.clone();

        tauri::async_runtime::spawn(async move {
            let mut events = HashMap::new();
            logger.add_log("Trade processor started");

            let items = trade.get_valid_items(&trade_type, vec![]);
            events.insert("total_items", items.len().to_string());
            events.insert("trade_type", trade_type.to_string());
            events.insert("platinum", trade.platinum.to_string());
            let mut operations = OperationSet::new();

            logger.add_log(format!(
                "Valid items found: {} | Player: {}",
                items.len(),
                trade.player_name
            ));
            if settings.live_scraper.general.auto_trade {
                operations.add("AutoTrade");
                logger.add_log("AutoTrade enabled");
                events.insert("auto_trade", "enabled".to_string());
            }

            let Some(item) = items.first().cloned() else {
                events.insert("missing_items", "true".to_string());
                events.insert("items", json!(items).to_string());
                events.insert("logs", json!(logs).to_string());
                events.insert("success", "false".to_string());
                handle_missing_items(&trade, &logger);
                events.insert("operations", operations.operations.join(", "));
                track_event!(EventType::TradeAccepted, events);
                return;
            };
            logger.add_log(format!("Primary item: {}", item));
            if operations.has("AutoTrade") && items.len() > 1 {
                // Log every item, each with its share of the platinum.
                auto_log_items(&trade, trade_type, order_type, &mut operations, &logger).await;
                events.insert("multi_item_auto", "true".to_string());
            } else if needs_multi_processing(&items, &item) {
                handle_multi_items(&trade, trade_type, order_type, &mut operations, &logger).await;
                events.insert("multi_item_processing", "true".to_string());
            } else {
                operations.add("Found");
                logger.add_log("Single item found, skipping multi-item processing");
                events.insert("single_item_processing", "true".to_string());
            }

            execute_auto_trade_if_needed(&trade, order_type, item, &mut operations, &logger).await;

            logger.add_log(format!(
                "Trade completed with operations: {}",
                operations.operations.join(", ")
            ));
            events.insert("operations", operations.operations.join(", "));
            events.insert("success", "true".to_string());
            track_event!(EventType::TradeAccepted, events);

            process_operations(&trade, operations);
        });
    }
}

//----------------------------
//         MULTI-ITEM PROCESSING
//----------------------------

fn needs_multi_processing(items: &[TradeItem], item: &TradeItem) -> bool {
    items.len() > 1 || item.properties.get_property_value("requireSubType", false)
}

fn handle_missing_items(trade: &PlayerTrade, logger: &ZipLogger) {
    logger.add_log("No valid items found");

    warning(
        "OnTradeEvent",
        "No valid items found in trade",
        &LoggerOptions::default(),
    );

    notify_gui!(
        "on_trade_event",
        "yellow",
        "no_valid_items",
        json!({ "player_name": trade.player_name }),
        json!({})
    );
}

//----------------------------
//         MULTI ITEM HANDLER
//----------------------------

async fn handle_multi_items(
    trade: &PlayerTrade,
    trade_type: TradeClassification,
    order_type: OrderType,
    operations: &mut OperationSet,
    logger: &ZipLogger,
) {
    operations.add("MultipleItems");
    logger.add_log("Multiple items or subtype requirement detected");

    match process_mutable_items(trade, trade_type, order_type).await {
        Ok(op) => {
            logger.add_log(&format!(
                "Mutable item processing completed | Operations: {:?}",
                op.operations
            ));
            operations.merge(&op);
        }
        Err(mut e) => {
            e = e.with_location(get_location!());
            logger.add_log(&format!("Error in process_mutable_items | Error: {}", e));
        }
    }
}

//----------------------------
//         AUTO TRADE LOGIC
//----------------------------

async fn execute_auto_trade_if_needed(
    trade: &PlayerTrade,
    order_type: OrderType,
    item: TradeItem,
    operations: &mut OperationSet,
    logger: &ZipLogger,
) {
    if !(operations.any(&["Found", "SetFound"]) && operations.has("AutoTrade")) {
        logger.add_log("AutoTrade skipped");
        return;
    }

    match process_trade_item(item, trade.platinum, &trade.player_name, order_type).await {
        Ok(op) => {
            logger.add_log(&format!(
                "AutoTrade processing completed | Operations: {:?}",
                op.operations
            ));
            operations.merge(&op);
        }
        Err(e) => logger.add_log(&format!("Error in AutoTrade | Error: {}", e)),
    }
}

//----------------------------
//         CACHE + MUTATION LOGIC
//----------------------------

async fn process_mutable_items(
    trade: &PlayerTrade,
    trade_type: TradeClassification,
    order_type: OrderType,
) -> Result<OperationSet, Error> {
    let items = match trade_type {
        TradeClassification::Purchase => trade.offered_items.clone(),
        TradeClassification::Sale => trade.received_items.clone(),
        _ => return Ok(OperationSet::new()),
    };
    show_processing_window(
        trade,
        items.into_iter().map(|item| (item, None)).collect(),
        order_type,
    )
    .await
}

/// Opens the Processing Trades window for `items`. Each item comes with its share of the
/// trade's platinum, or None to pre-fill your own order price. When shares are given, the
/// rest of the trade was already logged, so the window's trade price is their total.
async fn show_processing_window(
    trade: &PlayerTrade,
    items: Vec<(TradeItem, Option<i64>)>,
    order_type: OrderType,
) -> Result<OperationSet, Error> {
    let mut operations = OperationSet::new();
    // log("Processing mutable trade items".to_string(), None);
    let (is_open, window) = get_or_create_window(
        "processing-trades",
        "clean?type=process_trade",
        "Processing Trades",
        Some((800.0, 600.0)),
        true,
    )?;

    let app = states::app_state()?.clone();

    let partial = items.iter().any(|(_, share)| share.is_some());
    let shares_total: i64 = items.iter().filter_map(|(_, share)| *share).sum();
    let mut items = items;
    for (item, share) in &mut items {
        if !item.is_valid() {
            continue;
        }

        let info = match item.get_trade_item_info() {
            Ok(info) => info,
            Err(_) => continue,
        };

        item.properties.set_property_value("name", json!(info.name));
        item.properties
            .set_property_value("subTypes", json!(info.sub_type));
        item.properties
            .set_property_value("wfm_url", json!(info.wfm_url));

        let price = match *share {
            // The window's price is per copy.
            Some(share) => (share as f64 / item.quantity.max(1) as f64).round() as i64,
            None => app
                .wfm_client
                .order()
                .cache_orders()
                .find_order(
                    &info.wfm_id,
                    &SubTypeExt::from_entity(item.sub_type.clone()),
                    order_type,
                )
                .map(|order| i64::from(order.platinum))
                .unwrap_or(0),
        };
        item.properties.set_property_value("price", json!(price));
        let is_wish_list_item = order_type == OrderType::Buy
            && is_wish_list_item(info.wfm_url, &item.sub_type)
                .await
                .map_err(|e| e.with_location(get_location!()))?;
        item.properties
            .set_property_value("isWishListItem", json!(is_wish_list_item));
    }

    let mut payload = json!(trade);
    if let Some(obj) = payload.as_object_mut() {
        obj.remove("offeredItems");
        obj.remove("receivedItems");
        obj.remove("logs");
    }
    if partial {
        payload["platinum"] = json!(shares_total);
    }
    // Remove invalid item from the list
    let items: Vec<TradeItem> = items
        .into_iter()
        .map(|(item, _)| item)
        .filter(|item| item.is_valid())
        .collect();
    payload["items"] = json!(items);

    let window_clone = window.clone();
    let payload_clone = payload.clone();

    window.once("initialize", move |_| {
        let _ = window_clone.emit("add_trade", payload_clone);
    });

    if is_open {
        let _ = window.emit("add_trade", payload);
    }
    operations.add(format!("Items:{}", items.len()));
    Ok(operations)
}

//----------------------------
//         MULTI ITEM AUTO LOGGING
//----------------------------

/// Logs every item of a multi-item trade when AutoTrade is on, instead of sending the whole
/// trade to the Processing Trades window. The platinum is split across the items by your
/// own order price for each (else its median price), so the shares add up to exactly what
/// changed hands. Items that need a sub type, or that fail to log, still go to the window
/// with their share.
async fn auto_log_items(
    trade: &PlayerTrade,
    trade_type: TradeClassification,
    order_type: OrderType,
    operations: &mut OperationSet,
    logger: &ZipLogger,
) {
    let items = trade.get_valid_items(
        &trade_type,
        vec![TradeItemType::Platinum, TradeItemType::Credits],
    );
    if items.is_empty() {
        handle_multi_items(trade, trade_type, order_type, operations, logger).await;
        return;
    }
    let weights: Vec<f64> = items
        .iter()
        .map(|item| unit_value(item, order_type) * item.quantity.max(1) as f64)
        .collect();
    let shares = split_platinum(trade.platinum, &weights);

    let mut logged: Vec<String> = vec![];
    let mut total_quantity = 0;
    let mut item_operations = OperationSet::new();
    let mut manual: Vec<(TradeItem, Option<i64>)> = vec![];
    for (item, share) in items.into_iter().zip(shares) {
        if item.properties.get_property_value("requireSubType", false) {
            logger.add_log(format!("Needs input: {} | Share: {}p", item, share));
            manual.push((item, Some(share)));
            continue;
        }
        logger.add_log(format!("Logging: {} | Share: {}p", item, share));
        match process_trade_item(item.clone(), share, &trade.player_name, order_type).await {
            Ok(op) => {
                total_quantity += item.quantity;
                logged.push(item.item_name());
                item_operations.merge(&op);
            }
            Err(e) => {
                logger.add_log(format!("Could not log {} | Error: {}", item, e));
                manual.push((item, Some(share)));
            }
        }
    }

    if logged.is_empty() {
        // Nothing could be logged: the whole trade goes to the window, as before.
        operations.add("MultipleItems");
    } else {
        operations.add("MultipleItemsLogged");
        let name = match logged.len() {
            1 => logged[0].clone(),
            n => format!("{} + {} more", logged[0], n - 1),
        };
        // Added before the items' own Name/Quantity, which process_operations would read first.
        operations.add(format!("Name: {}", name));
        operations.add(format!("Quantity: {}", total_quantity));
    }
    operations.merge(&item_operations);

    if !manual.is_empty() {
        operations.add("NeedsInput");
        if let Err(e) = show_processing_window(trade, manual, order_type).await {
            logger.add_log(format!(
                "Could not open the Processing Trades window | Error: {}",
                e
            ));
        }
    }
}

/// What one copy is worth when splitting a trade's platinum: your own order price for it,
/// else its median price, else 0 (split_platinum then values it at the others' average).
fn unit_value(item: &TradeItem, order_type: OrderType) -> f64 {
    let Ok(info) = item.get_trade_item_info() else {
        return 0.0;
    };
    if let Ok(app) = states::app_state() {
        let sub_type = SubTypeExt::from_entity(item.sub_type.clone());
        if let Some(order) =
            app.wfm_client
                .order()
                .cache_orders()
                .find_order(&info.wfm_id, &sub_type, order_type)
        {
            if order.platinum > 0 {
                return order.platinum as f64;
            }
        }
    }
    let Ok(cache) = states::cache_client() else {
        return 0.0;
    };
    match cache
        .item_price()
        .find_by(&info.wfm_url, item.sub_type.clone())
    {
        Ok(Some(price)) if price.median > 0.0 => price.median,
        Ok(Some(price)) => price.avg_price.max(0.0),
        _ => 0.0,
    }
}

//----------------------------
//         OPERATION RESOLUTION
//----------------------------

fn process_operations(trade: &PlayerTrade, operations: OperationSet) {
    let settings = match states::get_settings() {
        Ok(s) => s.notifications.on_new_trade,
        Err(e) => {
            e.log("OnTradeEvent");
            return;
        }
    };
    // Find Name:Item Name and Quantity:#
    let name = operations
        .get_value_after("Name")
        .unwrap_or_else(|| "Unknown Item".to_string());

    let quantity = operations
        .get_value_after("Quantity")
        .and_then(|n| n.parse::<i64>().ok())
        .unwrap_or(0);

    let (refresh_db, notify_type, notify_color) = if operations.has("AutoTrade") {
        if operations.has("MultipleItemsLogged") {
            // The lists are refreshed below: one trade can touch several of them.
            if operations.has("NeedsInput") {
                (None, "multiple_items_partial", "yellow")
            } else {
                (None, "success", "green.7")
            }
        } else if operations.has("MultipleItems") {
            (None, "multiple_items", "yellow")
        } else if operations.contains("StockRiven_") && !operations.has("StockRiven_NotFound") {
            (Some(UIEvent::RefreshStockRivens), "success", "green.7")
        } else if operations.any(&["WishListItemBought_Deleted", "WishListItemBought_Updated"]) {
            (Some(UIEvent::RefreshWishListItems), "success", "green.7")
        } else if operations.any(&[
            "ItemSell_Deleted",
            "ItemSell_Updated",
            "ItemBuy_Created",
            "ItemBuy_Updated",
        ]) {
            (Some(UIEvent::RefreshStockItems), "success", "green.7")
        } else {
            (None, "", "")
        }
    } else {
        (None, "", "")
    };

    if let Some(event) = refresh_db {
        send_event!(event, json!({"source": "OnTradeEvent"}));
    }
    if operations.has("MultipleItemsLogged") {
        let mut touched = vec![];
        if operations
            .operations
            .iter()
            .any(|op| op.starts_with("StockRiven_") && op != "StockRiven_NotFound")
        {
            touched.push(UIEvent::RefreshStockRivens);
        }
        if operations.any(&["WishListItemBought_Deleted", "WishListItemBought_Updated"]) {
            touched.push(UIEvent::RefreshWishListItems);
        }
        if operations.any(&[
            "ItemSell_Deleted",
            "ItemSell_Updated",
            "ItemBuy_Created",
            "ItemBuy_Updated",
        ]) {
            touched.push(UIEvent::RefreshStockItems);
        }
        for event in touched {
            send_event!(event, json!({"source": "OnTradeEvent"}));
        }
    }
    if !notify_type.is_empty() {
        notify_gui!(
            "on_trade_event",
            notify_color,
            notify_type,
            json!({
                "player_name": trade.player_name,
                "trade_type": trade.trade_type,
                "platinum": trade.platinum,
                "quantity": quantity,
                "item_name": name,
                "operations": json!(operations.operations)
            }),
            json!({})
        );
    }

    settings.send(&trade.get_notify_variables(), Some(json!(trade)));

    info(
        get_component("TradeAccepted"),
        &trade.to_string(),
        &LoggerOptions::default(),
    );
}

//----------------------------
//         PROCESS TRADE ITEM (DOMAIN ROUTER)
//----------------------------

async fn process_trade_item(
    item: TradeItem,
    platinum: i64,
    player_name: &str,
    order_type: OrderType,
) -> Result<OperationSet, Error> {
    let mut operations = OperationSet::new();
    operations.add(format!("Quantity: {}", item.quantity));
    // Handle Imprints
    if item.item_type == TradeItemType::Imprint {
        let model = handle_transaction(
            entity::transaction::Model::new(
                item.properties
                    .get_property_value("wfmUrl", "Unknown Imprint".to_string()),
                item.properties
                    .get_property_value("wfmUrl", "Unknown Imprint".to_string()),
                item.properties.get_property_value("name", "".to_string()),
                entity::enums::TransactionItemType::Item,
                item.unique_name.clone(),
                item.sub_type.clone(),
                item.properties.get_property_value("tags", vec![]),
                if order_type == OrderType::Buy {
                    TransactionType::Purchase
                } else {
                    TransactionType::Sale
                },
                item.quantity,
                player_name,
                platinum,
                2000 * item.quantity,
                Some(json!({
                    "petName": item.sub_type.unwrap().variant.unwrap_or("Unknown".to_string())
                })),
            ),
            &operations,
        )
        .await
        .map_err(|e| e.with_location(get_location!()))?;
        operations.add(format!("Name: {}", model.item_name));
        return Ok(operations);
    }

    // Handle Rivens
    if item.item_type == TradeItemType::RivenUnVeiled {
        let (op, model) = handle_riven_by_name(
            item.raw,
            &item.unique_name,
            item.sub_type.clone().unwrap_or_default(),
            platinum,
            player_name,
            order_type,
            &OperationSet::new(),
        )
        .await
        .map_err(|e| e.with_location(get_location!()))?;
        operations.merge(&op);
        if !operations.has("StockRiven_NotFound") {
            if let Some(model) = model {
                operations.add(format!("Name: {} {}", model.weapon_name, model.mod_name));
            }
        }
        return Ok(operations);
    }

    // Handle Wish List
    if order_type == OrderType::Buy {
        let (op, model) = handle_wish_list(
            &item.unique_name,
            &item.sub_type,
            item.quantity,
            platinum,
            player_name,
            OrderType::Buy,
            &OperationSet::from(vec!["ReturnOn:NotFound"]),
        )
        .await
        .map_err(|e| e.with_location(get_location!()))?;
        operations.merge(&op);
        if !op.has("WishListItemBought_NotFound") {
            operations.add(format!("Name: {}", model.item_name));
            return Ok(operations);
        }
    }

    // Handle Stock Items
    let (op, model) = handle_item(
        item.unique_name.clone(),
        item.sub_type.clone(),
        item.quantity,
        platinum,
        player_name,
        order_type,
        &OperationSet::from(vec!["SkipWFMCheck:ItemSell_NotFound"]), // Will skip WFM check if the item is not found in Stock when selling.
    )
    .await
    .map_err(|e| e.with_location(get_location!()))?;
    operations.merge(&op);
    if !op.ends_with("_NotFound") {
        operations.add(format!("Name: {}", model.item_name));
    }
    Ok(operations)
}

//----------------------------
//         LINE HANDLER IMPLEMENTATION
//----------------------------

impl LineHandler for OnTradeEvent {
    fn process_line(&mut self, entry: &LineEntry) -> Result<(bool, DetectionStatus), Error> {
        // Handle multiline trade message collection
        if self.operations.has("GettingTradeMessage") {
            let trade_end = self.detection.is_end_of_trade(
                &entry.line,
                &entry.prev_line,
                &[DetectionStatus::Combined],
            );
            if trade_end.is_found() {
                self.operations.remove("GettingTradeMessage");
                self.operations.add("WaitingConfirmation");
                self.logger.add_log("Trade Message Collection Ended With:");
                self.logger
                    .add_log(format!("       {entry} | Detection: {:?}", trade_end));
                self.logger
                    .add_log("Switching to mode: Waiting for Trade Confirmation");
                return Ok((false, trade_end));
            } else if !is_start_of_log(&entry.line) {
                let mut clone = entry.clone();
                clone.clear_newlines();
                self.logger.add_log(format!("Add message {clone}"));
                self.logs.push(clone);
                return Ok((false, DetectionStatus::Line));
            } else {
                return Ok((false, DetectionStatus::None));
            }
        }
        // Detect start of trade
        let trade_start = self.detection.is_beginning_of_trade(
            &entry.line,
            &entry.prev_line,
            &[entry
                .prev_detection
                .replace_if_matches(&[DetectionStatus::Line], DetectionStatus::Combined)],
        );
        if trade_start.is_found() {
            self.logger = ZipLogger::new();
            self.logger.operations.add("DumpLog:trade.log");
            self.logger.add_log("Initialized Trade Logger");
            self.logger.add_log("Trade Started With:");
            self.logger
                .add_log(format!("       {entry} | Detection: {:?}", trade_start));

            self.operations.add("TradeStarted");

            self.current_trade.trade_time = chrono::Local::now().with_timezone(&chrono::Utc);

            self.operations.add("GettingTradeMessage");
            self.logger
                .add_log("Switching to mode: Collecting Trade Message");

            return Ok((true, trade_start));
        }

        // Nothing else to do unless we're waiting for confirmation
        if !self.operations.has("WaitingConfirmation") {
            return Ok((false, DetectionStatus::None));
        }

        let (status, result) = self.detection.get_trade_result(
            &entry.line,
            &entry.prev_line,
            &[entry
                .prev_detection
                .replace_if_matches(&[DetectionStatus::Line], DetectionStatus::Combined)],
        );
        if result == TradeResult::Unknown {
            return Ok((false, status));
        }

        self.logger
            .add_log(format!("Trade {} With:", result.display()));
        self.logger
            .add_log(format!("       {entry} | Detection: {:?}", status));
        self.logger.add_log(format!(
            "Switching to mode: Processing Trade Logs {} message lines collected",
            self.logs.len()
        ));
        self.start_process_logs();
        match result {
            TradeResult::Failed | TradeResult::Cancelled | TradeResult::OnTradeAcceptedFailed => {
                track_event!(
                    result.event_name(),
                    [
                        ("success", "true".to_string()),
                        ("trade_result", result.metric_name().to_string()),
                        ("message_line_count", self.logs.len().to_string()),
                    ]
                );
                self.logger
                    .add_log("Trade Failed or Cancelled, resetting state");
                info(
                    get_component("TradeFailed"),
                    &format!(
                        "Trade failed or cancelled with result: {}",
                        result.display()
                    ),
                    &LoggerOptions::default(),
                );
            }
            TradeResult::Success => {
                self.logger
                    .add_log("Switching to mode: Finalize trade and items");
                self.trade_accepted()?;
            }
            _ => {}
        }
        self.create_log_file()?;
        self.reset();
        Ok((false, DetectionStatus::None))
    }
}
