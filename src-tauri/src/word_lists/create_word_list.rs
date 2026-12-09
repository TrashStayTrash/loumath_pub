use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::students::student_rules::validate_study_year;
use crate::word_lists::word_list_dto::WordListDto;
use crate::word_lists::word_list_queries::{ensure_name_available, load_list, replace_words};
use crate::word_lists::word_list_rules::{validate_list_name, validate_words};
use crate::AppState;

/// Creates a non-primary list with its words in one transaction.
#[tauri::command]
pub fn create_word_list(
    study_year: i64,
    name: String,
    words: Vec<String>,
    state: State<'_, AppState>,
) -> Result<WordListDto, AppError> {
    validate_study_year(study_year)?;
    let name = validate_list_name(&name)?;
    let words = validate_words(&words)?;
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        ensure_name_available(tx, study_year, &name, 0)?;
        tx.execute(
            "INSERT INTO liste_dictee (annee_etude, nom, principale) VALUES (?1, ?2, 0)",
            rusqlite::params![study_year, name],
        )?;
        let list_id = tx.last_insert_rowid();
        replace_words(tx, list_id, &words)?;
        load_list(tx, list_id)
    })
}
