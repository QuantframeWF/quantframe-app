use serde_json::json;
use utils::*;

#[test]
fn error_context_logging() -> Result<(), Box<dyn std::error::Error>> {
    // Initialize the logger
    init_logger();

    // Test with small context (should display in full)
    println!("1. Testing small context:");
    let small_error = Error::new("TestComponent", "Small context test", get_location!())
        .with_context(json!({"key": "value", "number": 42}));
    small_error.log("test_errors.log");

    // Test with large context (should be truncated for console)
    println!("2. Testing large context:");
    let large_text = "x".repeat(3000); // Create a 3000 character string
    let large_error = Error::new("TestComponent", "Large context test", get_location!())
        .with_context(json!({"large_data": large_text, "metadata": "some info"}));
    large_error.log("test_errors.log");

    // Test without context
    println!("3. Testing without context:");
    let no_context_error = Error::new("TestComponent", "No context test", get_location!())
        .with_cause("Just a simple error");
    no_context_error.log("test_errors.log");

    println!("Done! Check logs/[date]/test_errors.log for full context data.");

    Ok(())
}
