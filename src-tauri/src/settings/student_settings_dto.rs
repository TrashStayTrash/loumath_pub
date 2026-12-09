use serde::{Deserialize, Serialize};

/// One game checkbox of the settings screen.
#[derive(Debug, Serialize)]
pub struct GameSettingDto {
    pub code: String,
    pub matiere: String,
    pub nom: String,
    pub enabled: bool,
}

/// The five help switches.
#[derive(Debug, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct HelpSettingsDto {
    pub read_aloud: bool,
    pub tap_to_place: bool,
    pub count_dots: bool,
    pub hint_after_errors: bool,
    pub stopwatch: bool,
}

/// The two sound switches: error sound and spoken tip.
#[derive(Debug, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct SoundSettingsDto {
    pub error_sound: bool,
    pub tip_voice: bool,
}

/// All settings of one student, defaults filled in.
#[derive(Debug, Serialize)]
pub struct StudentSettingsDto {
    pub student_id: i64,
    pub number_levels: Vec<i64>,
    pub cards_mode: String,
    pub letters_used: String,
    pub letters_case: String,
    pub words_per_level: Vec<i64>,
    pub games: Vec<GameSettingDto>,
    pub help: HelpSettingsDto,
    pub sound: SoundSettingsDto,
    pub english_themes: Vec<String>,
    pub word_list_years: Vec<i64>,
}
