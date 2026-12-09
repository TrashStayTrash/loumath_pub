use tauri::State;

use crate::error::AppError;
use crate::stats::courage_stars::read_subject_star_total;
use crate::stats::enabled_game_filter::{disabled_value, game_prefix, ENABLED_GAME_CONDITION};
use crate::stats::subject_summary_dto::SubjectSummaryDto;
use crate::students::student_queries::ensure_student_exists;
use crate::AppState;

const SUBJECTS: [&str; 4] = ["nombres", "lettres", "mots", "anglais"];

/// Per subject: games, finished games and crowns of the chosen student; unknown id is an error.
#[tauri::command]
pub fn get_subject_summaries(student_id: i64, state: State<'_, AppState>) -> Result<Vec<SubjectSummaryDto>, AppError> {
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    ensure_student_exists(&conn, student_id)?;
    let mut summaries = Vec::with_capacity(SUBJECTS.len());
    for subject in SUBJECTS {
        let game_count: i64 = conn.query_row(
            "SELECT COUNT(*) FROM jeu WHERE matiere = ?1 AND deleted_at IS NULL",
            [subject],
            |row| row.get(0),
        )?;
        let finished_count: i64 = conn.query_row(
            "SELECT COUNT(DISTINCT p.jeu_id) FROM progression p JOIN jeu j ON j.id = p.jeu_id \
             WHERE j.matiere = ?1 AND j.deleted_at IS NULL AND p.enfant_id = ?2 \
             AND p.termine = 1 AND p.deleted_at IS NULL",
            rusqlite::params![subject, student_id],
            |row| row.get(0),
        )?;
        let crown_total: i64 = conn.query_row(
            "SELECT COUNT(*) FROM couronne c JOIN jeu j ON j.id = c.jeu_id \
             WHERE j.matiere = ?1 AND j.deleted_at IS NULL AND c.enfant_id = ?2 AND c.deleted_at IS NULL",
            rusqlite::params![subject, student_id],
            |row| row.get(0),
        )?;
        summaries.push(SubjectSummaryDto {
            matiere: subject.to_string(),
            game_count,
            finished_count,
            crown_total,
            star_total: read_subject_star_total(&conn, student_id, subject)?,
        });
    }
    Ok(summaries)
}
