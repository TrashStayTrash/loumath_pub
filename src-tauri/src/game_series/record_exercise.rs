use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::game_series::game_series_queries::find_game_by_code;
use crate::game_series::record_exercise_dto::RecordExerciseDto;
use crate::game_series::record_exercise_queries::{exercise_exists, insert_exercise};
use crate::game_series::record_exercise_rules::validate_exercise;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Saves one answered exercise of a series; rejects invalid data and duplicates.
#[tauri::command]
pub fn record_exercise(student_id: i64, exercise: RecordExerciseDto, state: State<'_, AppState>) -> Result<(), AppError> {
    validate_exercise(&exercise)?;
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        find_student(tx, student_id)?;
        let game = find_game_by_code(tx, &exercise.game_code)?;
        if exercise_exists(tx, student_id, game.id, &exercise)? {
            return Err(AppError::Validation("Cet exercice est déjà enregistré dans cette série.".into()));
        }
        insert_exercise(tx, student_id, game.id, &exercise)
    })
}
