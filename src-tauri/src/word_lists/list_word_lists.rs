use tauri::State;

use crate::error::AppError;
use crate::students::student_rules::validate_study_year;
use crate::word_lists::word_list_dto::WordListDto;
use crate::word_lists::word_list_queries::load_lists_for_year;
use crate::AppState;

/// Lists the custom dictation lists of a study year with their words.
#[tauri::command]
pub fn list_word_lists(study_year: i64, state: State<'_, AppState>) -> Result<Vec<WordListDto>, AppError> {
    validate_study_year(study_year)?;
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    load_lists_for_year(&conn, study_year)
}
