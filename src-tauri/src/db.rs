use rusqlite::Connection;

use crate::error::AppError;

/// Runs `work` in a transaction: COMMIT on `Ok`, ROLLBACK on `Err`.
pub fn with_transaction<T>(
    conn: &mut Connection,
    work: impl FnOnce(&Connection) -> Result<T, AppError>,
) -> Result<T, AppError> {
    let tx = conn.transaction()?;
    let value = work(&tx)?;
    tx.commit()?;
    Ok(value)
}
