use tauri::{AppHandle, State};

use crate::error::AppError;
use crate::game_series::exercise_timer_dto::StartExerciseTimerDto;
use crate::game_series::exercise_timer_runner::spawn_exercise_timer;
use crate::game_series::exercise_timer_state::ExerciseTimerState;
use crate::game_series::game_series_constants::*;
use crate::game_series::game_series_queries::{find_game_by_code, find_progression};
use crate::settings::student_settings_reader::read_student_settings;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Starts the timer of the current exercise when a limit applies (setting on, level 4 or 5).
/// Any running timer is cancelled first.
#[tauri::command]
pub fn start_exercise_timer(
    student_id: i64,
    game_code: String,
    app: AppHandle,
    state: State<'_, AppState>,
    timer: State<'_, ExerciseTimerState>,
) -> Result<StartExerciseTimerDto, AppError> {
    timer.cancel()?;
    let limit_applies = {
        let conn = state
            .db
            .lock()
            .map_err(|_| AppError::Other("La base de données est indisponible.".into()))?;
        let student = find_student(&conn, student_id)
            .map_err(|_| AppError::Validation("Élève introuvable.".into()))?;
        let game = find_game_by_code(&conn, &game_code)
            .map_err(|_| AppError::Validation("Jeu introuvable.".into()))?;
        let settings = read_student_settings(&conn, &student)?;
        let progression = find_progression(&conn, student_id, game.id)?;
        settings.help.stopwatch && progression.niveau >= STOPWATCH_FIRST_LEVEL
    };
    if !limit_applies {
        return Ok(StartExerciseTimerDto { running: false, timer_id: None, limit_seconds: None });
    }
    let (timer_id, cancel_flag) = timer.replace()?;
    spawn_exercise_timer(app, timer_id, STOPWATCH_SECONDS, cancel_flag)?;
    Ok(StartExerciseTimerDto { running: true, timer_id: Some(timer_id), limit_seconds: Some(STOPWATCH_SECONDS) })
}
