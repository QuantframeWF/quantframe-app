use qf_app_lib::log_parser::events::on_language::extract_language;

#[test]
fn extracts_language_from_ee_log_line() {
    assert_eq!(
        extract_language("2.693 Sys [Info]: Using language: _en"),
        Some("en")
    );
    assert_eq!(
        extract_language("0.079 Sys [Diag]: Process Command-line: -language:en"),
        None
    );
    assert_eq!(extract_language("Using language: _"), None);
}
