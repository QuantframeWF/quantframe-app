use utils::*;

#[test]
fn single_file_zip_logging() -> Result<(), Error> {
    println!("=== Single File Zip Logging Test ===");

    // Initialize logger
    init_logger();

    // Create a zip logger
    let zip_logger = ZipLogger::new();
    println!("Started zip archive: single_file_test.zip");

    // Add a custom text file for comparison
    let metadata = "Archive Metadata\n================\nCreated: 2025-07-26\nEntries: 5\nNote: All logs are now in combined_logs.txt\n";
    zip_logger.create_file("archive_info.txt", metadata);

    // Finalize the zip
    zip_logger.finalize("single_file_test.zip")?;

    println!("=== Test completed: check logs/[date]/single_file_test.zip ===");

    Ok(())
}
