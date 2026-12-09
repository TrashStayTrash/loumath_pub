//! Read of the failed exercises of a subject from `reponse`.
use rusqlite::{params, Connection};

use crate::error::AppError;
use crate::game_series::failed_exercise_dto::FailedExerciseDto;

/// Most recent failed statements returned to the mistakes mini-game.
pub const FAILED_EXERCISES_LIMIT: i64 = 10;

/// Latest failed exercises of the subject, one per distinct statement and game,
/// leaving out statements answered successfully later in the same game.
pub fn find_failed_exercises(conn: &Connection, student_id: i64, subject: &str) -> Result<Vec<FailedExerciseDto>, AppError> {
    let mut statement = conn.prepare(
        "SELECT j.code, r.enonce, r.bonne_reponse, r.explication, r.niveau \
         FROM reponse r JOIN jeu j ON j.id = r.jeu_id \
         WHERE r.enfant_id = ?1 AND j.matiere = ?2 AND r.reussi = 0 \
           AND r.deleted_at IS NULL AND j.deleted_at IS NULL \
           AND r.id = (SELECT MAX(f.id) FROM reponse f WHERE f.enfant_id = r.enfant_id \
                       AND f.jeu_id = r.jeu_id AND f.enonce = r.enonce AND f.reussi = 0 AND f.deleted_at IS NULL) \
           AND NOT EXISTS (SELECT 1 FROM reponse s WHERE s.enfant_id = r.enfant_id AND s.jeu_id = r.jeu_id \
                           AND s.enonce = r.enonce AND s.reussi = 1 AND s.id > r.id AND s.deleted_at IS NULL) \
         ORDER BY r.id DESC LIMIT ?3",
    )?;
    let rows = statement
        .query_map(params![student_id, subject, FAILED_EXERCISES_LIMIT], |row| {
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
