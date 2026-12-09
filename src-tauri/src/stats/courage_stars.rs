use rusqlite::{params, Connection};
use tauri::State;

use crate::error::AppError;
use crate::students::student_queries::ensure_student_exists;
use crate::AppState;

/// Prefix of the `parametre.cle` of the courage stars of a game, for example `etoiles.nombres.compter`.
const STAR_KEY_PREFIX: &str = "etoiles.";

fn star_key(game_code: &str) -> String {
    format!("{STAR_KEY_PREFIX}{game_code}")
}

fn parse_star_count(text: &str) -> Result<i64, AppError> {
    text.parse::<i64>()
        .map_err(|_| AppError::Validation(format!("total d'étoiles invalide : {text}")))
}

/// Courage stars earned by the student in one game (0 when none).
fn read_game_star_total(conn: &Connection, student_id: i64, game_code: &str) -> Result<i64, AppError> {
    match conn.query_row(
        "SELECT valeur FROM parametre WHERE enfant_id = ?1 AND cle = ?2 AND deleted_at IS NULL",
        params![student_id, star_key(game_code)],
        |row| row.get::<_, String>(0),
    ) {
        Ok(text) => parse_star_count(&text),
        Err(rusqlite::Error::QueryReturnedNoRows) => Ok(0),
        Err(error) => Err(error.into()),
    }
}

/// Courage stars earned by the student in all the games of a subject, disabled games included.
pub fn read_subject_star_total(conn: &Connection, student_id: i64, subject: &str) -> Result<i64, AppError> {
    let mut statement = conn.prepare(
        "SELECT valeur FROM parametre WHERE enfant_id = ?1 AND cle LIKE ?2 AND deleted_at IS NULL",
    )?;
    let pattern = format!("{STAR_KEY_PREFIX}{subject}.%");
    let texts = statement
        .query_map(params![student_id, pattern], |row| row.get::<_, String>(0))?
        .collect::<Result<Vec<_>, _>>()?;
    texts.iter().try_fold(0, |sum, text| Ok(sum + parse_star_count(text)?))
}

/// Adds one courage star (a retry after a mistake) to the game and returns the game total.
#[tauri::command]
pub fn add_courage_star(student_id: i64, game_code: String, state: State<'_, AppState>) -> Result<i64, AppError> {
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    ensure_student_exists(&conn, student_id)?;
    let game_exists: i64 = conn.query_row(
        "SELECT COUNT(*) FROM jeu WHERE code = ?1 AND deleted_at IS NULL",
        params![game_code],
        |row| row.get(0),
    )?;
    if game_exists == 0 {
        return Err(AppError::Validation(format!("jeu inconnu : {game_code}")));
    }
    let total = read_game_star_total(&conn, student_id, &game_code)? + 1;
    conn.execute(
        "INSERT INTO parametre (enfant_id, cle, valeur) VALUES (?1, ?2, ?3) \
         ON CONFLICT (enfant_id, cle) WHERE deleted_at IS NULL DO UPDATE SET \
         valeur = excluded.valeur, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
        params![student_id, star_key(&game_code), total.to_string()],
    )?;
    Ok(total)
}
