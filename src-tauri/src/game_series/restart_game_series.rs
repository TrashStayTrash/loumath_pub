use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::game_series::game_series_queries::{find_game_by_code, find_progression};
use crate::game_series::restart_game_series_queries::start_next_part;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Starts a finished game again from level 1 in a new part; crowns are kept.
#[tauri::command]
pub fn restart_game_series(student_id: i64, game_code: String, state: State<'_, AppState>) -> Result<(), AppError> {
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        find_student(tx, student_id)?;
        let game = find_game_by_code(tx, &game_code)?;
        let progression = find_progression(tx, student_id, game.id)?;
        if !progression.finished {
            return Err(AppError::Validation("Ce jeu n'est pas terminé : on ne peut pas le recommencer.".into()));
        }
        start_next_part(tx, student_id, game.id, progression.partie_no + 1)
    })
}
