use std::time::{Duration, Instant};

use crate::live_scraper::enums::Recovery;

pub const MAX_FAILURES: u32 = 8;

#[derive(Debug, Default)]
pub struct Backoff {
    pub failures: u32,
    retry_at: Option<Instant>,
}

impl Backoff {
    pub fn ready(&self) -> bool {
        self.retry_at.map_or(true, |t| Instant::now() >= t)
    }
    pub fn ok(&mut self) {
        self.failures = 0;
        self.retry_at = None;
    }
    /// A transient failure: wait longer each time and give up after MAX_FAILURES in a row.
    pub fn fail(&mut self) -> Recovery {
        self.failures += 1;
        if self.failures >= MAX_FAILURES {
            return Recovery::Stop;
        }
        let secs = (5u64 << (self.failures - 1)).min(300);
        self.retry_at = Some(Instant::now() + Duration::from_secs(secs));
        Recovery::Retry(secs)
    }
}
