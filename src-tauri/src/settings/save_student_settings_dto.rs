use serde::Deserialize;

use crate::settings::student_settings_dto::{HelpSettingsDto, SoundSettingsDto};

/// Enabled flag of one game, as sent by the settings screen.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct GameChoiceDto {
    pub code: String,
    pub enabled: bool,
}

/// All settings to store for one student. Unknown keys are rejected.
#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SaveStudentSettingsDto {
    pub number_levels: Vec<i64>,
    pub cards_mode: String,
    pub letters_used: String,
    pub letters_case: String,
    pub words_per_level: Vec<i64>,
    pub games: Vec<GameChoiceDto>,
    pub help: HelpSettingsDto,
    pub sound: SoundSettingsDto,
    pub english_themes: Vec<String>,
    pub word_list_years: Vec<i64>,
}
