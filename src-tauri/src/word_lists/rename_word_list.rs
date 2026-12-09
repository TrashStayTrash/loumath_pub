use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::word_lists::word_list_dto::WordListDto;
use crate::word_lists::word_list_queries::{ensure_name_available, load_list};
use crate::word_lists::word_list_rules::validate_list_name;
use crate::AppState;

/// Renames a list; the name stays unique within its year.
#[tauri::command]
pub fn rename_word_list(
    list_id: i64,
    name: String,
    state: State<'_, AppState>,
) -> Result<WordListDto, AppError> {
    let name = validate_list_name(&name)?;
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        let list = load_list(tx, list_id)?;
        ensure_name_available(tx, list.study_year, &name, list_id)?;
        tx.execute(
            "UPDATE liste_dictee SET nom = ?1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?2",
            rusqlite::params![name, list_id],
        )?;
        load_list(tx, list_id)
    })
}
