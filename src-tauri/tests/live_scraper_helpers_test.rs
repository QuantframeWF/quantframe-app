use qf_app_lib::live_scraper::modules::helpers::{lone_undercuts, should_apply_max_price_drop};
use wf_market::enums::OrderType;

#[test]
fn max_price_drop_never_holds_a_new_order() {
    // No order yet (price 0), two buyers: this used to return MaxPriceDrop and post at 1p.
    assert_eq!(
        should_apply_max_price_drop(5, 3, 0, 50, vec![50, 48], OrderType::Buy),
        None
    );
    assert_eq!(
        should_apply_max_price_drop(5, 3, 0, 50, vec![50, 52], OrderType::Sell),
        None
    );
}

#[test]
fn max_price_drop_still_holds_an_existing_order_against_a_lone_jump() {
    // One buyer jumped 20p above our 20p order: keep 20p.
    assert_eq!(
        should_apply_max_price_drop(5, 3, 20, 40, vec![40, 21], OrderType::Buy),
        Some("MaxPriceDrop".to_string())
    );
    // One seller dropped 20p under our 40p listing: keep 40p.
    assert_eq!(
        should_apply_max_price_drop(5, 3, 40, 20, vec![20, 39], OrderType::Sell),
        Some("MaxPriceDrop".to_string())
    );
}

#[test]
fn max_price_drop_follows_a_move_the_market_backs() {
    assert_eq!(
        should_apply_max_price_drop(5, 3, 20, 40, vec![40, 39, 38, 37, 36], OrderType::Buy),
        None
    );
    // Within the allowed 5p.
    assert_eq!(
        should_apply_max_price_drop(5, 3, 20, 24, vec![24], OrderType::Buy),
        None
    );
}

#[test]
fn lone_undercuts_ignores_a_lone_bait_listing() {
    // One account at 5p, the market at 20-22p, the item trades around 21p.
    assert_eq!(lone_undercuts(&[5, 20, 21, 22], 5, 3, Some(21.0), true), 1);
    // Two baits close together, still a small run in front of a bigger market.
    assert_eq!(
        lone_undercuts(&[5, 8, 20, 21, 22], 5, 3, Some(21.0), true),
        2
    );
}

#[test]
fn lone_undercuts_follows_a_real_price_level() {
    // Four sellers down there with three allowed: that is the market.
    assert_eq!(lone_undercuts(&[5, 6, 7, 8, 20], 5, 3, Some(21.0), true), 0);
    // As many orders low as high: follow them, as before.
    assert_eq!(lone_undercuts(&[5, 6, 50, 51], 5, 3, None, true), 0);
    // An undercut within the allowed gap is normal competition.
    assert_eq!(lone_undercuts(&[17, 20, 21, 22], 5, 3, Some(21.0), true), 0);
    // The cheap order sits where the item trades: the others are overpriced.
    assert_eq!(lone_undercuts(&[20, 40, 41, 42], 5, 3, Some(21.0), true), 0);
}

#[test]
fn lone_undercuts_is_off_with_the_default_settings() {
    assert_eq!(lone_undercuts(&[5, 20, 21, 22], -1, 3, Some(21.0), true), 0);
    assert_eq!(lone_undercuts(&[5, 20, 21, 22], 5, -1, Some(21.0), true), 0);
    assert_eq!(
        lone_undercuts(&[5, 20, 21, 22], -1, -1, Some(21.0), true),
        0
    );
}

#[test]
fn lone_undercuts_mirrors_for_buy_orders() {
    // A troll buy order at 60p over a 30p market (dearest first).
    assert_eq!(
        lone_undercuts(&[60, 30, 29, 28], 5, 3, Some(31.0), false),
        1
    );
    assert_eq!(
        lone_undercuts(&[33, 30, 29, 28], 5, 3, Some(31.0), false),
        0
    );
}
