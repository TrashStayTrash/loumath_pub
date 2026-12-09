use serde::Serialize;

/// Result of a finished series of ten exercises.
#[derive(Debug, Serialize)]
pub struct FinishGameSeriesDto {
    pub success_count: i64,
    pub passed: bool,
    pub niveau: i64,
    pub termine: bool,
    pub crown_count: i64,
}
