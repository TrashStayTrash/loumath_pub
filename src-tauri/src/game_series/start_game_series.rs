use tauri::State;

use crate::error::AppError;
use crate::game_series::crown_queries::count_crowns;
use crate::game_series::game_series_queries::*;
use crate::game_series::start_game_series_dto::StartGameSeriesDto;
use crate::settings::student_settings_reader::read_student_settings;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Prepares the next series of a game; refuses unknown, disabled or finished games.
#[tauri::command]
pub fn start_game_series(student_id: i64, game_code: String, state: State<'_, AppState>) -> Result<StartGameSeriesDto, AppError> {
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    let student = find_student(&conn, student_id)?;
    let game = find_game_by_code(&conn, &game_code)?;
    let settings = read_student_settings(&conn, &student)?;
    let enabled = settings.games.iter().any(|setting| setting.code == game_code && setting.enabled);
    if !enabled {
        return Err(AppError::Validation("Ce jeu est désactivé pour cet élève.".into()));
    }
    let progression = find_progression(&conn, student_id, game.id)?;
    if progression.finished {
        return Err(AppError::Validation("Ce jeu est déjà terminé.".into()));
    }
    let serie_no = next_series_number(&conn, student_id, game.id, progression.partie_no, progression.niveau)?;
    let last_enonce = find_last_enonce(&conn, student_id, game.id)?;
    let crown_count = count_crowns(&conn, student_id, game.id)?;
    Ok(StartGameSeriesDto {
        game_id: game.id,
        game_name: game.name,
        niveau: progression.niveau,
        partie_no: progression.partie_no,
        serie_no,
        crown_count,
        number_levels: settings.number_levels,
        last_enonce,
        help: settings.help,
    })
}
