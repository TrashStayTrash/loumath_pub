//! Reads of `jeu`, `progression` and `reponse` for a game series.
use rusqlite::{Connection, OptionalExtension};

use crate::error::AppError;
use crate::game_series::game_series_constants::*;

const GAME_TABLE_NAME: &str = "jeu";

pub struct GameRow {
    pub id: i64,
    pub name: String,
}

pub struct ProgressionRow {
    pub niveau: i64,
    pub partie_no: i64,
    pub finished: bool,
}

/// Active game by its text code; NotFound when unknown.
pub fn find_game_by_code(conn: &Connection, game_code: &str) -> Result<GameRow, AppError> {
    let found = conn
        .query_row(
            "SELECT id, nom FROM jeu WHERE code = ?1 AND deleted_at IS NULL",
            [game_code],
            |row| Ok(GameRow { id: row.get(0)?, name: row.get(1)? }),
        )
        .optional()?;
    found.ok_or(AppError::NotFound { table: GAME_TABLE_NAME, id: 0 })
}

/// Progression of the student for the game; absent row means level 1, part 1.
pub fn find_progression(conn: &Connection, student_id: i64, game_id: i64) -> Result<ProgressionRow, AppError> {
    let found = conn
        .query_row(
            "SELECT niveau, partie_no, termine FROM progression \
             WHERE enfant_id = ?1 AND jeu_id = ?2 AND deleted_at IS NULL",
            [student_id, game_id],
            |row| Ok(ProgressionRow { niveau: row.get(0)?, partie_no: row.get(1)?, finished: row.get::<_, i64>(2)? != 0 }),
        )
        .optional()?;
    Ok(found.unwrap_or(ProgressionRow { niveau: FIRST_LEVEL, partie_no: FIRST_PART_NUMBER, finished: false }))
}

/// Next series number: highest recorded for the student, game, part and level, plus one.
pub fn next_series_number(conn: &Connection, student_id: i64, game_id: i64, partie_no: i64, niveau: i64) -> Result<i64, AppError> {
    let highest: Option<i64> = conn.query_row(
        "SELECT MAX(serie_no) FROM reponse \
         WHERE enfant_id = ?1 AND jeu_id = ?2 AND partie_no = ?3 AND niveau = ?4 AND deleted_at IS NULL",
        [student_id, game_id, partie_no, niveau],
        |row| row.get(0),
    )?;
    Ok(highest.map_or(FIRST_SERIES_NUMBER, |number| number + 1))
}

/// Statement of the most recent answer of the student for the game, if any.
pub fn find_last_enonce(conn: &Connection, student_id: i64, game_id: i64) -> Result<Option<String>, AppError> {
    Ok(conn
        .query_row(
            "SELECT enonce FROM reponse WHERE enfant_id = ?1 AND jeu_id = ?2 AND deleted_at IS NULL \
             ORDER BY id DESC LIMIT 1",
            [student_id, game_id],
            |row| row.get(0),
        )
        .optional()?)
}
