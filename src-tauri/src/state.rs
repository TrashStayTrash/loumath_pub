use std::sync::Mutex;

use rusqlite::Connection;

/// Shared application state: the SQLite connection behind a mutex.
pub struct AppState {
    pub db: Mutex<Connection>,
}
