use tauri::State;

use crate::error::AppError;
use crate::game_series::failed_exercise_dto::FailedExerciseDto;
use crate::game_series::failed_exercise_queries::find_failed_exercises;
use crate::students::student_queries::ensure_student_exists;
use crate::AppState;

const SUBJECTS: [&str; 4] = ["nombres", "lettres", "mots", "anglais"];

/// Last failed exercises of a subject for the student (read only).
#[tauri::command]
pub fn list_failed_exercises(student_id: i64, subject_code: String, state: State<'_, AppState>) -> Result<Vec<FailedExerciseDto>, AppError> {
    if !SUBJECTS.contains(&subject_code.as_str()) {
        return Err(AppError::Validation(format!("unknown subject: {subject_code}")));
    }
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    ensure_student_exists(&conn, student_id)?;
    find_failed_exercises(&conn, student_id, &subject_code)
}
