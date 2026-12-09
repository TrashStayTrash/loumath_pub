//! Read of the failed exercises of a subject from `reponse`.
use rusqlite::{params, Connection};

use crate::error::AppError;
use crate::game_series::failed_exercise_dto::FailedExerciseDto;

/// Most recent failed statements returned to the mistakes mini-game.
pub const FAILED_EXERCISES_LIMIT: i64 = 10;

/// Subjects of the games, the same codes as `jeu.matiere`.
pub const SUBJECTS: [&str; 4] = ["nombres", "lettres", "mots", "anglais"];

const REPLAYED_KEY_PREFIX: &str = "erreurs.rejouees.";

fn replayed_key(subject: &str) -> String {
    format!("{REPLAYED_KEY_PREFIX}{subject}")
}

/// Remembers that every error recorded so far in the subject was replayed: only newer errors are listed afterwards.
pub fn mark_failed_exercises_replayed(conn: &Connection, student_id: i64, subject: &str) -> Result<(), AppError> {
    let last_answer_id: i64 = conn.query_row(
        "SELECT COALESCE(MAX(id), 0) FROM reponse WHERE enfant_id = ?1",
        params![student_id],
        |row| row.get(0),
    )?;
    conn.execute(
        "INSERT INTO parametre (enfant_id, cle, valeur) VALUES (?1, ?2, ?3) \
         ON CONFLICT (enfant_id, cle) WHERE deleted_at IS NULL DO UPDATE SET \
         valeur = excluded.valeur, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')",
        params![student_id, replayed_key(subject), last_answer_id.to_string()],
    )?;
    Ok(())
}

/// Latest failed exercises of the subject, one per distinct statement and game,
/// leaving out statements answered successfully later in the same game.
pub fn find_failed_exercises(conn: &Connection, student_id: i64, subject: &str) -> Result<Vec<FailedExerciseDto>, AppError> {
    let mut statement = conn.prepare(
        "SELECT j.code, r.enonce, r.bonne_reponse, r.explication, r.niveau \
         FROM reponse r JOIN jeu j ON j.id = r.jeu_id \
         WHERE r.enfant_id = ?1 AND j.matiere = ?2 AND r.reussi = 0 \
           AND r.id > COALESCE((SELECT CAST(p.valeur AS INTEGER) FROM parametre p \
                                WHERE p.enfant_id = r.enfant_id AND p.cle = ?4 AND p.deleted_at IS NULL), 0) \
           AND r.deleted_at IS NULL AND j.deleted_at IS NULL \
           AND r.id = (SELECT MAX(f.id) FROM reponse f WHERE f.enfant_id = r.enfant_id \
                       AND f.jeu_id = r.jeu_id AND f.enonce = r.enonce AND f.reussi = 0 AND f.deleted_at IS NULL) \
           AND NOT EXISTS (SELECT 1 FROM reponse s WHERE s.enfant_id = r.enfant_id AND s.jeu_id = r.jeu_id \
                           AND s.enonce = r.enonce AND s.reussi = 1 AND s.id > r.id AND s.deleted_at IS NULL) \
         ORDER BY r.id DESC LIMIT ?3",
    )?;
    let rows = statement
        .query_map(params![student_id, subject, FAILED_EXERCISES_LIMIT, replayed_key(subject)], |row| {
            Ok(FailedExerciseDto {
                game_code: row.get(0)?,
                enonce: row.get(1)?,
                bonne_reponse: row.get(2)?,
                explication: row.get(3)?,
                niveau: row.get(4)?,
            })
        })?
        .collect::<Result<Vec<_>, _>>()?;
    Ok(rows)
}
