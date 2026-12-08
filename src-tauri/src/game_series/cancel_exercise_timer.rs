use tauri::State;

use crate::error::AppError;
use crate::game_series::exercise_timer_state::ExerciseTimerState;

/// Stops the running exercise timer (answer given, move on, or leaving the game page).
#[tauri::command]
pub fn cancel_exercise_timer(timer: State<'_, ExerciseTimerState>) -> Result<(), AppError> {
    timer.cancel()
}
