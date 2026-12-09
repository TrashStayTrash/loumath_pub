use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::word_lists::word_list_dto::WordListDto;
use crate::word_lists::word_list_queries::{load_lists_for_year, load_list};
use crate::AppState;

/// Makes a list the primary of its year, clearing the previous primary; returns the year's lists.
#[tauri::command]
pub fn set_primary_word_list(list_id: i64, state: State<'_, AppState>) -> Result<Vec<WordListDto>, AppError> {
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        let list = load_list(tx, list_id)?;
        tx.execute(
            "UPDATE liste_dictee SET principale = 0, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') \
             WHERE annee_etude = ?1 AND principale = 1 AND deleted_at IS NULL",
            [list.study_year],
        )?;
        tx.execute(
            "UPDATE liste_dictee SET principale = 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?1",
            [list_id],
        )?;
        load_lists_for_year(tx, list.study_year)
    })
}
