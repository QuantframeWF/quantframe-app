#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ErrorKind {
    /// Won't fix itself: stop the scraper.
    Fatal,
    /// Server or connection trouble: wait and retry.
    Transient,
    /// Routine: log it and carry on.
    Ignore,
}
