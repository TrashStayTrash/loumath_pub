use tauri::State;

use crate::error::AppError;
use crate::students::student_dto::{student_from_row, StudentDto};
use crate::AppState;

/// All active students, oldest first.
#[tauri::command]
pub fn list_students(state: State<'_, AppState>) -> Result<Vec<StudentDto>, AppError> {
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    let mut statement = conn.prepare(
        "SELECT id, prenom, annee_etude FROM enfant WHERE deleted_at IS NULL ORDER BY id",
    )?;
    let students = statement
        .query_map([], student_from_row)?
        .collect::<Result<Vec<_>, _>>()?;
    Ok(students)
}
