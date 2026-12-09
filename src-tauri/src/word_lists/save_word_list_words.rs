use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::word_lists::word_list_dto::WordListDto;
use crate::word_lists::word_list_queries::{load_list, replace_words};
use crate::word_lists::word_list_rules::validate_words;
use crate::AppState;

/// Replaces all the words of a list (3 to 20, normalised, no duplicate).
#[tauri::command]
pub fn save_word_list_words(
    list_id: i64,
    words: Vec<String>,
    state: State<'_, AppState>,
) -> Result<WordListDto, AppError> {
    let words = validate_words(&words)?;
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        load_list(tx, list_id)?;
        replace_words(tx, list_id, &words)?;
        tx.execute(
            "UPDATE liste_dictee SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ?1",
            [list_id],
        )?;
        load_list(tx, list_id)
    })
}
