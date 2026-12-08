use tauri::State;

use crate::error::AppError;
use crate::settings::student_settings_dto::StudentSettingsDto;
use crate::settings::student_settings_reader::read_default_student_settings;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Default settings of one student (nothing read or written in `parametre`); unknown student is an error.
#[tauri::command]
pub fn get_default_student_settings(student_id: i64, state: State<'_, AppState>) -> Result<StudentSettingsDto, AppError> {
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    let student = find_student(&conn, student_id)?;
    read_default_student_settings(&conn, &student)
}
