use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::thread;
use std::time::Duration;

use tauri::{AppHandle, Emitter};

use crate::error::AppError;
use crate::game_series::exercise_timer_dto::{ExerciseTimerExpiredDto, ExerciseTimerTickDto};
use crate::game_series::game_series_constants::*;

/// Starts the timer thread: one tick event per second, then one expired event at the limit.
/// A cancelled timer stops without sending anything more.
pub fn spawn_exercise_timer(app: AppHandle, timer_id: u64, limit_seconds: i64, cancel_flag: Arc<AtomicBool>) -> Result<(), AppError> {
    thread::Builder::new()
        .name("exercise-timer".into())
        .spawn(move || {
            for elapsed_seconds in 1..=limit_seconds {
                thread::sleep(Duration::from_secs(EXERCISE_TIMER_TICK_SECONDS));
                if cancel_flag.load(Ordering::SeqCst) {
                    return;
                }
                let tick = ExerciseTimerTickDto { timer_id, elapsed_seconds, remaining_seconds: limit_seconds - elapsed_seconds };
                if let Err(err) = app.emit(EXERCISE_TIMER_TICK_EVENT, tick) {
                    eprintln!("Chronomètre: envoi du tick impossible: {err}");
                    return;
                }
            }
            if let Err(err) = app.emit(EXERCISE_TIMER_EXPIRED_EVENT, ExerciseTimerExpiredDto { timer_id }) {
                eprintln!("Chronomètre: envoi de l'expiration impossible: {err}");
            }
        })
        .map(|_| ())
        .map_err(|err| AppError::Other(format!("Le chronomètre n'a pas pu démarrer: {err}")))
}
