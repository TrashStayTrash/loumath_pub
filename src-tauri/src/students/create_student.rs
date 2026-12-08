use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::students::student_dto::StudentDto;
use crate::students::student_rules::{validate_first_name, validate_study_year};
use crate::AppState;

/// Creates a student after validating first name and study year.
#[tauri::command]
pub fn create_student(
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
        tx.execute(
            "INSERT INTO enfant (prenom, annee_etude) VALUES (?1, ?2)",
            rusqlite::params![first_name, study_year],
        )?;
        Ok(StudentDto { id: tx.last_insert_rowid(), prenom: first_name, annee_etude: study_year })
    })
}
