#[derive(Debug, PartialEq, Eq)]
pub enum Recovery {
    Stop,
    Retry(u64),
}
