use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex};

use crate::error::AppError;

/// The single running exercise timer: its id and the flag that stops its thread.
struct RunningTimer {
    cancel_flag: Arc<AtomicBool>,
}

/// Managed state holding at most one running exercise timer.
#[derive(Default)]
pub struct ExerciseTimerState {
    running: Mutex<Option<RunningTimer>>,
    last_timer_id: AtomicU64,
}

impl ExerciseTimerState {
    /// Cancels the running timer, if any.
    pub fn cancel(&self) -> Result<(), AppError> {
        let mut running = self.lock()?;
        if let Some(timer) = running.take() {
            timer.cancel_flag.store(true, Ordering::SeqCst);
        }
        Ok(())
    }

    /// Cancels the running timer and registers a new one; returns its id and cancel flag.
    pub fn replace(&self) -> Result<(u64, Arc<AtomicBool>), AppError> {
        let mut running = self.lock()?;
        if let Some(timer) = running.take() {
            timer.cancel_flag.store(true, Ordering::SeqCst);
        }
        let timer_id = self.last_timer_id.fetch_add(1, Ordering::SeqCst) + 1;
        let cancel_flag = Arc::new(AtomicBool::new(false));
        *running = Some(RunningTimer { cancel_flag: Arc::clone(&cancel_flag) });
        Ok((timer_id, cancel_flag))
    }

    fn lock(&self) -> Result<std::sync::MutexGuard<'_, Option<RunningTimer>>, AppError> {
        self.running
            .lock()
            .map_err(|_| AppError::Other("Le chronomètre est indisponible.".into()))
    }
}
