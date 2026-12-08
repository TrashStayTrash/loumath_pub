use tauri::State;

use crate::db::with_transaction;
use crate::error::AppError;
use crate::settings::save_student_settings_dto::SaveStudentSettingsDto;
use crate::settings::student_settings_dto::StudentSettingsDto;
use crate::settings::student_settings_reader::read_student_settings;
use crate::settings::student_settings_writer::write_student_settings;
use crate::students::student_queries::find_student;
use crate::AppState;

/// Saves all settings of one student in ONE transaction and returns the stored settings.
#[tauri::command]
pub fn save_student_settings(
    student_id: i64,
    settings: SaveStudentSettingsDto,
    state: State<'_, AppState>,
) -> Result<StudentSettingsDto, AppError> {
    let mut conn = state
        .db
        .lock()
        .map_err(|_| AppError::Other("database lock poisoned".into()))?;
    with_transaction(&mut conn, |tx| {
        let student = find_student(tx, student_id)?;
        write_student_settings(tx, student_id, &settings)?;
        read_student_settings(tx, &student)
    })
}
