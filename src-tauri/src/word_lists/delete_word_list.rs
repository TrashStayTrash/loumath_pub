use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::word_lists::word_list_queries::load_list;
use crate::AppState;

/// Soft-deletes a list and its words; the primary flag goes with the list.
#[tauri::command]
pub fn delete_word_list(list_id: i64, state: State<'_, AppState>) -> Result<(), AppError> {
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        load_list(tx, list_id)?;
        tx.execute(
            "UPDATE mot_dictee SET deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), \
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') \
             WHERE liste_dictee_id = ?1 AND deleted_at IS NULL",
            [list_id],
        )?;
        tx.execute(
            "UPDATE liste_dictee SET principale = 0, deleted_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'), \
             updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?1",
            [list_id],
        )?;
        Ok(())
    })
}
