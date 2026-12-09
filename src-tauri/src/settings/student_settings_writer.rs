//! Validates the settings to save and turns them into `parametre` rows.
use rusqlite::Connection;

use crate::error::AppError;
use crate::settings::save_student_settings_dto::SaveStudentSettingsDto;
use crate::settings::setting_keys::*;
use crate::settings::setting_rules::*;
use crate::settings::setting_values::{encode_bool, encode_list};

const UPSERT_SETTING: &str = "INSERT INTO parametre (enfant_id, cle, valeur) VALUES (?1, ?2, ?3) \
     ON CONFLICT (enfant_id, cle) WHERE deleted_at IS NULL DO UPDATE SET \
     valeur = excluded.valeur, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

fn load_game_codes(conn: &Connection) -> Result<Vec<String>, AppError> {
    let mut statement = conn.prepare("SELECT code FROM jeu WHERE deleted_at IS NULL")?;
    let codes = statement.query_map([], |row| row.get::<_, String>(0))?.collect::<Result<Vec<_>, _>>()?;
    Ok(codes)
}

fn validate_level_values(
    label: &str,
    values: &[i64],
    validate: fn(i64) -> Result<(), AppError>,
) -> Result<(), AppError> {
    if values.len() != LEVEL_COUNT {
        return Err(AppError::Validation(format!("{label} : {LEVEL_COUNT} valeurs attendues")));
    }
    values.iter().try_for_each(|value| validate(*value))
}

fn validate_settings(settings: &SaveStudentSettingsDto, known_codes: &[String]) -> Result<(), AppError> {
    validate_level_values("valeurs de N", &settings.number_levels, validate_number_level)?;
    validate_level_values("mots par niveau", &settings.words_per_level, validate_words_per_level)?;
    validate_option("cartes à ranger", &settings.cards_mode, &CARDS_MODES)?;
    validate_option("lettres utilisées", &settings.letters_used, &LETTERS_USED_OPTIONS)?;
    validate_option("écriture des lettres", &settings.letters_case, &LETTERS_CASE_OPTIONS)?;
    for game in &settings.games {
        validate_game_code(known_codes, &game.code)?;
    }
    validate_english_themes(&settings.english_themes)?;
    validate_word_list_years(&settings.word_list_years)
}

fn build_rows(settings: &SaveStudentSettingsDto) -> Vec<(String, String)> {
    let mut rows = Vec::new();
    for (index, value) in settings.number_levels.iter().enumerate() {
        rows.push((level_key(NUMBER_LEVEL_PREFIX, index + 1), value.to_string()));
    }
    for (index, value) in settings.words_per_level.iter().enumerate() {
        rows.push((level_key(WORDS_LEVEL_PREFIX, index + 1), value.to_string()));
    }
    rows.push((CARDS_MODE.to_string(), settings.cards_mode.clone()));
    rows.push((LETTERS_USED.to_string(), settings.letters_used.clone()));
    rows.push((LETTERS_CASE.to_string(), settings.letters_case.clone()));
    for game in &settings.games {
        rows.push((game_key(&game.code), encode_bool(game.enabled)));
    }
    let help = &settings.help;
    rows.push((HELP_READ_ALOUD.to_string(), encode_bool(help.read_aloud)));
    rows.push((HELP_TAP_TO_PLACE.to_string(), encode_bool(help.tap_to_place)));
    rows.push((HELP_COUNT_DOTS.to_string(), encode_bool(help.count_dots)));
    rows.push((HELP_HINT.to_string(), encode_bool(help.hint_after_errors)));
    rows.push((HELP_STOPWATCH.to_string(), encode_bool(help.stopwatch)));
    rows.push((SOUND_ERROR.to_string(), encode_bool(settings.sound.error_sound)));
    rows.push((SOUND_TIP_VOICE.to_string(), encode_bool(settings.sound.tip_voice)));
    rows.push((ENGLISH_THEMES.to_string(), encode_list(&settings.english_themes)));
    rows.push((WORD_LISTS.to_string(), encode_list(&settings.word_list_years)));
    rows
}

/// Validates everything, then upserts every key (call inside a transaction).
pub fn write_student_settings(
    conn: &Connection,
    student_id: i64,
    settings: &SaveStudentSettingsDto,
) -> Result<(), AppError> {
    validate_settings(settings, &load_game_codes(conn)?)?;
    for (key, value) in build_rows(settings) {
        conn.execute(UPSERT_SETTING, rusqlite::params![student_id, key, value])?;
    }
    Ok(())
}
