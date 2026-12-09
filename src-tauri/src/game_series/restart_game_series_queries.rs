//! Write of `progression` when a finished game is played again.
use rusqlite::{params, Connection};

use crate::error::AppError;
use crate::game_series::game_series_constants::FIRST_LEVEL;

/// Moves the active progression to the next part, level 1, not finished.
pub fn start_next_part(conn: &Connection, student_id: i64, game_id: i64, next_partie_no: i64) -> Result<(), AppError> {
    conn.execute(
        "UPDATE progression SET partie_no = ?3, niveau = ?4, termine = 0, \
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') \
         WHERE enfant_id = ?1 AND jeu_id = ?2 AND deleted_at IS NULL",
        params![student_id, game_id, next_partie_no, FIRST_LEVEL],
    )?;
    Ok(())
}
