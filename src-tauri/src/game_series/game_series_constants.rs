//! Fixed rules shared by every game series.

pub const FIRST_LEVEL: i64 = 1;
pub const LAST_LEVEL: i64 = 5;
pub const FIRST_EXERCISE_NUMBER: i64 = 1;
pub const EXERCISES_PER_SERIES: i64 = 10;
pub const EXERCISES_TO_PASS: i64 = 7;
pub const FIRST_PART_NUMBER: i64 = 1;
pub const FIRST_SERIES_NUMBER: i64 = 1;
/// Seconds allowed per exercise when the stopwatch is on.
pub const STOPWATCH_SECONDS: i64 = 60;
/// The stopwatch only runs from this level.
pub const STOPWATCH_FIRST_LEVEL: i64 = 4;
/// Event sent to the UI every tick while an exercise timer runs.
pub const EXERCISE_TIMER_TICK_EVENT: &str = "exercise-timer-tick";
/// Event sent to the UI once when the limit is reached.
pub const EXERCISE_TIMER_EXPIRED_EVENT: &str = "exercise-timer-expired";
/// Seconds between two tick events.
pub const EXERCISE_TIMER_TICK_SECONDS: u64 = 1;
