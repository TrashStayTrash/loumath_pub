//! Writes and duplicate check of `reponse` rows for a series.
use rusqlite::{params, Connection};

use crate::error::AppError;
use crate::game_series::record_exercise_dto::RecordExerciseDto;

pub fn exercise_exists(conn: &Connection, student_id: i64, game_id: i64, exercise: &RecordExerciseDto) -> Result<bool, AppError> {
    let count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM reponse WHERE enfant_id = ?1 AND jeu_id = ?2 AND partie_no = ?3 \
         AND niveau = ?4 AND serie_no = ?5 AND exercice_no = ?6 AND deleted_at IS NULL",
        params![student_id, game_id, exercise.partie_no, exercise.niveau, exercise.serie_no, exercise.exercice_no],
        |row| row.get(0),
    )?;
    Ok(count > 0)
}

pub fn insert_exercise(conn: &Connection, student_id: i64, game_id: i64, exercise: &RecordExerciseDto) -> Result<(), AppError> {
    conn.execute(
        "INSERT INTO reponse (enfant_id, jeu_id, partie_no, niveau, serie_no, exercice_no, enonce, \
         reponse_donnee, bonne_reponse, explication, reussi, temps_ms, repondu_le) \
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))",
        params![
            student_id,
            game_id,
            exercise.partie_no,
            exercise.niveau,
            exercise.serie_no,
            exercise.exercice_no,
            exercise.enonce,
            exercise.reponse_donnee,
            exercise.bonne_reponse,
            exercise.explication,
            exercise.reussi,
            exercise.temps_ms,
        ],
    )?;
    Ok(())
}
