//! Reads and writes of `couronne`: one crown per finished game part.
use rusqlite::{params, Connection};

use crate::error::AppError;

/// Adds the crown earned when the last level of a part is passed.
pub fn insert_crown(conn: &Connection, student_id: i64, game_id: i64, partie_no: i64) -> Result<(), AppError> {
    conn.execute(
        "INSERT INTO couronne (enfant_id, jeu_id, partie_no, obtenue_le) \
         VALUES (?1, ?2, ?3, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))",
        params![student_id, game_id, partie_no],
    )?;
    Ok(())
}

/// Number of non-deleted crowns of the student for the game.
pub fn count_crowns(conn: &Connection, student_id: i64, game_id: i64) -> Result<i64, AppError> {
    let count = conn.query_row(
        "SELECT COUNT(*) FROM couronne WHERE enfant_id = ?1 AND jeu_id = ?2 AND deleted_at IS NULL",
        params![student_id, game_id],
        |row| row.get(0),
    )?;
    Ok(count)
}
