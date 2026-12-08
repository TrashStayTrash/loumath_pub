/** Response of start_exercise_timer (snake_case, like the Rust object). */
export interface StartedExerciseTimer {
  running: boolean;
  timer_id: number | null;
  limit_seconds: number | null;
}

/** Payload of the exercise-timer-tick event. */
export interface ExerciseTimerTick {
  timer_id: number;
  elapsed_seconds: number;
  remaining_seconds: number;
}

/** Payload of the exercise-timer-expired event. */
export interface ExerciseTimerExpired {
  timer_id: number;
}
