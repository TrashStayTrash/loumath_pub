use serde::Serialize;

use crate::settings::student_settings_dto::HelpSettingsDto;

/// Everything the game screen needs to begin one series of ten exercises.
#[derive(Debug, Serialize)]
pub struct StartGameSeriesDto {
    pub game_id: i64,
    pub game_name: String,
    pub niveau: i64,
    pub partie_no: i64,
    pub serie_no: i64,
    pub crown_count: i64,
    pub number_levels: Vec<i64>,
    pub last_enonce: Option<String>,
    pub help: HelpSettingsDto,
}
