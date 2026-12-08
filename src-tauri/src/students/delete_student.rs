use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::students::student_queries::ensure_student_exists;
use crate::AppState;

/// Tables holding rows of a student (real DELETE, soft-deleted rows included).
const STUDENT_DATA_DELETES: [&str; 5] = [
    "DELETE FROM progression WHERE enfant_id = ?1",
    "DELETE FROM couronne WHERE enfant_id = ?1",
    "DELETE FROM reponse WHERE enfant_id = ?1",
    "DELETE FROM parametre WHERE enfant_id = ?1",
    "DELETE FROM enfant WHERE id = ?1",
];

/// Erases the student and all their data in one transaction; unknown id is an error.
#[tauri::command]
pub fn delete_student(student_id: i64, state: State<'_, AppState>) -> Result<(), AppError> {
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        ensure_student_exists(tx, student_id)?;
        for statement in STUDENT_DATA_DELETES {
            tx.execute(statement, [student_id])?;
        }
        Ok(())
    })
}
