//! Series totals from `reponse` and the write of `progression` when a series ends.
use rusqlite::{params, Connection};

use crate::error::AppError;

pub struct SeriesTotals {
    pub row_count: i64,
    pub success_count: i64,
}

pub fn series_totals(conn: &Connection, student_id: i64, game_id: i64, partie_no: i64, niveau: i64, serie_no: i64) -> Result<SeriesTotals, AppError> {
    let totals = conn.query_row(
        "SELECT COUNT(*), COALESCE(SUM(reussi), 0) FROM reponse \
         WHERE enfant_id = ?1 AND jeu_id = ?2 AND partie_no = ?3 AND niveau = ?4 AND serie_no = ?5 \
         AND deleted_at IS NULL",
        params![student_id, game_id, partie_no, niveau, serie_no],
        |row| Ok(SeriesTotals { row_count: row.get(0)?, success_count: row.get(1)? }),
    )?;
    Ok(totals)
}

/// Updates the active progression row, or creates it when the student had none.
pub fn save_progression(conn: &Connection, student_id: i64, game_id: i64, partie_no: i64, niveau: i64, finished: bool) -> Result<(), AppError> {
    let updated = conn.execute(
        "UPDATE progression SET niveau = ?3, termine = ?4, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') \
         WHERE enfant_id = ?1 AND jeu_id = ?2 AND deleted_at IS NULL",
        params![student_id, game_id, niveau, finished],
    )?;
    if updated == 0 {
        conn.execute(
            "INSERT INTO progression (enfant_id, jeu_id, partie_no, niveau, termine) VALUES (?1, ?2, ?3, ?4, ?5)",
            params![student_id, game_id, partie_no, niveau, finished],
        )?;
    }
    Ok(())
}
