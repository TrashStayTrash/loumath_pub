use tauri::State;

use crate::error::AppError;
use crate::game_series::failed_exercise_queries::{mark_failed_exercises_replayed, SUBJECTS};
use crate::students::student_queries::ensure_student_exists;
use crate::AppState;

/// The student replayed the failed exercises of a subject: they leave the list until a new error is recorded.
#[tauri::command]
pub fn clear_failed_exercises(student_id: i64, subject_code: String, state: State<'_, AppState>) -> Result<(), AppError> {
    if !SUBJECTS.contains(&subject_code.as_str()) {
        return Err(AppError::Validation(format!("unknown subject: {subject_code}")));
    }
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    ensure_student_exists(&conn, student_id)?;
    mark_failed_exercises_replayed(&conn, student_id, &subject_code)
}
