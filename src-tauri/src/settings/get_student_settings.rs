use tauri::State;

use crate::error::AppError;
use crate::settings::student_settings_dto::StudentSettingsDto;
use crate::settings::student_settings_reader::read_student_settings;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Settings of one student (defaults for missing rows); unknown student is an error.
#[tauri::command]
pub fn get_student_settings(student_id: i64, state: State<'_, AppState>) -> Result<StudentSettingsDto, AppError> {
    let conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    let student = find_student(&conn, student_id)?;
    read_student_settings(&conn, &student)
}
