use rusqlite::Connection;

use crate::error::AppError;
use crate::students::student_dto::{student_from_row, StudentDto};

const TABLE_NAME: &str = "enfant";

/// Reads one active student by id; explicit NotFound error when unknown.
pub fn find_student(conn: &Connection, student_id: i64) -> Result<StudentDto, AppError> {
    let mut statement = conn.prepare(
        "SELECT id, prenom, annee_etude FROM enfant WHERE id = ?1 AND deleted_at IS NULL",
    )?;
    let mut rows = statement.query_map([student_id], student_from_row)?;
    match rows.next() {
        Some(student) => Ok(student?),
        None => Err(AppError::NotFound { table: TABLE_NAME, id: student_id }),
    }
}

/// Fails with NotFound when the student does not exist.
pub fn ensure_student_exists(conn: &Connection, student_id: i64) -> Result<(), AppError> {
    find_student(conn, student_id).map(|_| ())
}
