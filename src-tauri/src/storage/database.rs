use std::path::Path;

use rusqlite::Connection;

use super::seed_games;
use crate::db::with_transaction;
use crate::error::AppError;
use crate::schema::bootstrap;

const INDEX_RESPONSE_SERIES: &str = r#"CREATE INDEX IF NOT EXISTS "idx_reponse_serie"
    ON "reponse" ("enfant_id", "jeu_id", "partie_no", "niveau", "serie_no")"#;

/// Opens the SQLite file, enables foreign keys, creates the schema, the extra index and the seed.
pub fn open_database(path: &Path) -> Result<Connection, AppError> {
    let mut conn = Connection::open(path)?;
    conn.pragma_update(None, "foreign_keys", "ON")?;
    bootstrap::apply_all(&mut conn)?;
    with_transaction(&mut conn, |tx| {
        tx.execute_batch(INDEX_RESPONSE_SERIES)?;
        Ok(())
    })?;
    seed_games::seed(&mut conn)?;
    Ok(conn)
}
