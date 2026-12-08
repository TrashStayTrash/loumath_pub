use serde::Serialize;

/// Answer of `start_exercise_timer`: `timer_id` and `limit_seconds` are null when no limit applies.
#[derive(Debug, Serialize)]
pub struct StartExerciseTimerDto {
    pub running: bool,
    pub timer_id: Option<u64>,
    pub limit_seconds: Option<i64>,
}

/// Payload of the `exercise-timer-tick` event.
#[derive(Debug, Clone, Serialize)]
pub struct ExerciseTimerTickDto {
    pub timer_id: u64,
    pub elapsed_seconds: i64,
    pub remaining_seconds: i64,
}

/// Payload of the `exercise-timer-expired` event.
#[derive(Debug, Clone, Serialize)]
pub struct ExerciseTimerExpiredDto {
    pub timer_id: u64,
}
