use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::students::student_dto::StudentDto;
use crate::students::student_queries::ensure_student_exists;
use crate::students::student_rules::{validate_first_name, validate_study_year};
use crate::AppState;

/// Renames a student and changes the study year; unknown id is an error.
#[tauri::command]
pub fn update_student(
    student_id: i64,
    first_name: String,
    study_year: i64,
    state: State<'_, AppState>,
) -> Result<StudentDto, AppError> {
    let first_name = validate_first_name(&first_name)?;
    validate_study_year(study_year)?;
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        ensure_student_exists(tx, student_id)?;
        tx.execute(
            "UPDATE enfant SET prenom = ?1, annee_etude = ?2, \
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?3",
            rusqlite::params![first_name, study_year, student_id],
        )?;
        Ok(StudentDto { id: student_id, prenom: first_name, annee_etude: study_year })
    })
}
