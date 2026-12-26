use utils::*;

#[test]
fn zip_logger_creates_and_finalizes_zip() {
    println!("Testing zip logger creation...");

    let zip_logger = ZipLogger::new();
    println!("✅ Zip logger created successfully");

    zip_logger.add_log("Hello from zip logger!");
    println!("✅ Added log entry to zip");

    // Finalize the zip
    if let Err(e) = zip_logger.finalize("test.zip") {
        panic!("❌ Error finalizing zip: {}", e);
    }
    println!("✅ Zip finalized successfully");
}
