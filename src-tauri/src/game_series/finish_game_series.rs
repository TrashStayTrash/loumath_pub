use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::game_series::crown_queries::{count_crowns, insert_crown};
use crate::game_series::finish_game_series_dto::FinishGameSeriesDto;
use crate::game_series::finish_game_series_queries::{save_progression, series_totals};
use crate::game_series::game_series_constants::*;
use crate::game_series::game_series_queries::{find_game_by_code, find_progression};
use crate::students::student_queries::find_student;
use crate::AppState;

/// Closes a series: counts successes, moves the level up when 7 of 10 are right, in one transaction.
#[tauri::command]
pub fn finish_game_series(
    student_id: i64,
    game_code: String,
    partie_no: i64,
    niveau: i64,
    serie_no: i64,
    state: State<'_, AppState>,
) -> Result<FinishGameSeriesDto, AppError> {
    if !(FIRST_LEVEL..=LAST_LEVEL).contains(&niveau) {
        return Err(AppError::Validation("Le niveau doit être entre 1 et 5.".into()));
    }
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        find_student(tx, student_id)?;
        let game = find_game_by_code(tx, &game_code)?;
        let progression = find_progression(tx, student_id, game.id)?;
        if progression.finished {
            return Err(AppError::Validation("Ce jeu est déjà terminé.".into()));
        }
        if progression.niveau != niveau || progression.partie_no != partie_no {
            return Err(AppError::Validation("Cette série ne correspond pas au niveau en cours.".into()));
        }
        let totals = series_totals(tx, student_id, game.id, partie_no, niveau, serie_no)?;
        if totals.row_count != EXERCISES_PER_SERIES {
            return Err(AppError::Validation("La série n'a pas exactement 10 exercices enregistrés.".into()));
        }
        let passed = totals.success_count >= EXERCISES_TO_PASS;
        let termine = passed && niveau == LAST_LEVEL;
        let new_niveau = if passed && niveau < LAST_LEVEL { niveau + 1 } else { niveau };
        save_progression(tx, student_id, game.id, partie_no, new_niveau, termine)?;
        if termine {
            insert_crown(tx, student_id, game.id, partie_no)?;
        }
        let crown_count = count_crowns(tx, student_id, game.id)?;
        Ok(FinishGameSeriesDto { success_count: totals.success_count, passed, niveau: new_niveau, termine, crown_count })
    })
}
