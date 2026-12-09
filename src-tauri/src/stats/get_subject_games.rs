use tauri::State;

use crate::error::AppError;
use crate::stats::enabled_game_filter::{disabled_value, game_prefix, ENABLED_GAME_CONDITION};
use crate::stats::courage_stars::read_subject_star_total;
use crate::stats::subject_games_dto::{GameCardDto, SubjectGamesDto};
use crate::students::student_queries::ensure_student_exists;
use crate::AppState;

const SUBJECTS: [&str; 4] = ["nombres", "lettres", "mots", "anglais"];

/// Games of one subject in mock order for the chosen student; unknown id is an error.
#[tauri::command]
pub fn get_subject_games(subject: String, student_id: i64, state: State<'_, AppState>) -> Result<SubjectGamesDto, AppError> {
    if !SUBJECTS.contains(&subject.as_str()) {
        return Err(AppError::Validation(format!("unknown subject: {subject}")));
    }
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    ensure_student_exists(&conn, student_id)?;
    let query = format!(
        "SELECT j.code, j.nom, \
         COALESCE((SELECT p.niveau FROM progression p WHERE p.jeu_id = j.id AND p.enfant_id = :student_id \
           AND p.deleted_at IS NULL ORDER BY p.partie_no DESC, p.niveau DESC LIMIT 1), 1), \
         COALESCE((SELECT p.termine FROM progression p WHERE p.jeu_id = j.id AND p.enfant_id = :student_id \
           AND p.deleted_at IS NULL ORDER BY p.partie_no DESC, p.niveau DESC LIMIT 1), 0), \
         (SELECT COUNT(*) FROM couronne c WHERE c.jeu_id = j.id AND c.enfant_id = :student_id AND c.deleted_at IS NULL), \
         COALESCE((SELECT CAST(s.valeur AS INTEGER) FROM parametre s WHERE s.enfant_id = :student_id \
           AND s.cle = 'etoiles.' || j.code AND s.deleted_at IS NULL), 0) \
         FROM jeu j WHERE j.matiere = :subject AND j.deleted_at IS NULL AND {ENABLED_GAME_CONDITION} ORDER BY j.id",
    );
    let mut statement = conn.prepare(&query)?;
    let games = statement
        .query_map(
            rusqlite::named_params! {
                ":subject": subject,
                ":student_id": student_id,
                ":game_prefix": game_prefix(),
                ":disabled_value": disabled_value(),
            }, |row| {
            Ok(GameCardDto {
                id: row.get(0)?,
                nom: row.get(1)?,
                niveau: row.get(2)?,
                termine: row.get::<_, i64>(3)? != 0,
                crown_count: row.get(4)?,
                star_count: row.get(5)?,
            })
            },
        )?
        .collect::<Result<Vec<_>, _>>()?;
    let crown_total = games.iter().map(|game| game.crown_count).sum();
    let star_total = read_subject_star_total(&conn, student_id, &subject)?;
    Ok(SubjectGamesDto { matiere: subject, crown_total, star_total, games })
}
