use qf_app_lib::enums::ErrorKind;
use qf_app_lib::live_scraper::client::error_kind;
use qf_app_lib::live_scraper::enums::Recovery;
use qf_app_lib::live_scraper::types::{backoff::MAX_FAILURES, Backoff};

#[test]
fn errors_are_sorted_into_stop_retry_and_ignore() {
    assert_eq!(error_kind("InternalServerError"), ErrorKind::Transient);
    assert_eq!(error_kind("RequestError"), ErrorKind::Transient);
    assert_eq!(error_kind(""), ErrorKind::Transient);
    assert_eq!(error_kind("Forbidden"), ErrorKind::Fatal);
    assert_eq!(error_kind("ParsingError"), ErrorKind::Fatal);
    assert_eq!(error_kind("NotFound"), ErrorKind::Ignore);
    assert_eq!(error_kind("OrderLimitExceeded"), ErrorKind::Ignore);
}

#[test]
fn backoff_doubles_to_five_minutes_then_stops() {
    let mut b = Backoff::default();
    assert!(b.ready());
    let waits: Vec<Recovery> = (0..MAX_FAILURES).map(|_| b.fail()).collect();
    assert_eq!(
        &waits[..7],
        &[5, 10, 20, 40, 80, 160, 300].map(Recovery::Retry)
    );
    assert_eq!(waits[7], Recovery::Stop);
    assert!(!b.ready(), "still waiting out the last retry");
    b.ok();
    assert!(b.ready());
    assert_eq!(b.fail(), Recovery::Retry(5), "a success resets the count");
}
