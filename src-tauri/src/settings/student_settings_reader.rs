//! Reads the stored settings of one student, defaults for missing rows.
use std::collections::HashMap;

use rusqlite::Connection;

use crate::error::AppError;
use crate::settings::setting_defaults::*;
use crate::settings::setting_keys::*;
use crate::settings::setting_values::*;
use crate::settings::student_settings_dto::{GameSettingDto, HelpSettingsDto, SoundSettingsDto, StudentSettingsDto};
use crate::students::student_dto::StudentDto;

type StoredValues = HashMap<String, String>;

fn load_stored_values(conn: &Connection, student_id: i64) -> Result<StoredValues, AppError> {
    let mut statement = conn.prepare(
        "SELECT cle, valeur FROM parametre WHERE enfant_id = ?1 AND deleted_at IS NULL",
    )?;
    let rows = statement
        .query_map([student_id], |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?)))?
        .collect::<Result<StoredValues, _>>()?;
    Ok(rows)
}

fn read_integers(stored: &StoredValues, prefix: &str, defaults: [i64; 5]) -> Result<Vec<i64>, AppError> {
    (1..=LEVEL_COUNT)
        .map(|level| {
            let key = level_key(prefix, level);
            match stored.get(&key) {
                Some(text) => decode_integer(&key, text),
                None => Ok(defaults[level - 1]),
            }
        })
        .collect()
}

fn read_text(stored: &StoredValues, key: &str, default: &str) -> String {
    stored.get(key).cloned().unwrap_or_else(|| default.to_string())
}

fn read_flag(stored: &StoredValues, key: &str, default: bool) -> Result<bool, AppError> {
    match stored.get(key) {
        Some(text) => decode_bool(key, text),
        None => Ok(default),
    }
}

fn read_games(conn: &Connection, stored: &StoredValues) -> Result<Vec<GameSettingDto>, AppError> {
    let mut statement =
        conn.prepare("SELECT code, matiere, nom FROM jeu WHERE deleted_at IS NULL ORDER BY id")?;
    let rows = statement
        .query_map([], |row| Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?, row.get::<_, String>(2)?)))?
        .collect::<Result<Vec<_>, _>>()?;
    rows.into_iter()
        .map(|(code, matiere, nom)| {
            let enabled = read_flag(stored, &game_key(&code), DEFAULT_GAME_ENABLED)?;
            Ok(GameSettingDto { code, matiere, nom, enabled })
        })
        .collect()
}

fn read_word_list_years(stored: &StoredValues, student: &StudentDto) -> Result<Vec<i64>, AppError> {
    match stored.get(WORD_LISTS) {
        Some(text) => decode_integer_list(WORD_LISTS, text),
        None => Ok((FIRST_STUDY_YEAR..=student.annee_etude).collect()),
    }
}

pub fn read_student_settings(conn: &Connection, student: &StudentDto) -> Result<StudentSettingsDto, AppError> {
    let stored = load_stored_values(conn, student.id)?;
    build_settings(conn, student, &stored)
}

/// Default settings of the student: nothing is read from `parametre`.
pub fn read_default_student_settings(conn: &Connection, student: &StudentDto) -> Result<StudentSettingsDto, AppError> {
    build_settings(conn, student, &StoredValues::new())
}

fn build_settings(conn: &Connection, student: &StudentDto, stored: &StoredValues) -> Result<StudentSettingsDto, AppError> {
    Ok(StudentSettingsDto {
        student_id: student.id,
        number_levels: read_integers(stored, NUMBER_LEVEL_PREFIX, DEFAULT_NUMBER_LEVELS)?,
        cards_mode: read_text(stored, CARDS_MODE, DEFAULT_CARDS_MODE),
        letters_used: read_text(stored, LETTERS_USED, DEFAULT_LETTERS_USED),
        letters_case: read_text(stored, LETTERS_CASE, DEFAULT_LETTERS_CASE),
        words_per_level: read_integers(stored, WORDS_LEVEL_PREFIX, DEFAULT_WORDS_PER_LEVEL)?,
        games: read_games(conn, stored)?,
        help: HelpSettingsDto {
            read_aloud: read_flag(stored, HELP_READ_ALOUD, DEFAULT_HELP_READ_ALOUD)?,
            tap_to_place: read_flag(stored, HELP_TAP_TO_PLACE, DEFAULT_HELP_TAP_TO_PLACE)?,
            count_dots: read_flag(stored, HELP_COUNT_DOTS, DEFAULT_HELP_COUNT_DOTS)?,
            hint_after_errors: read_flag(stored, HELP_HINT, DEFAULT_HELP_HINT)?,
            stopwatch: read_flag(stored, HELP_STOPWATCH, DEFAULT_HELP_STOPWATCH)?,
        },
        sound: SoundSettingsDto {
            error_sound: read_flag(stored, SOUND_ERROR, DEFAULT_SOUND_ERROR)?,
            tip_voice: read_flag(stored, SOUND_TIP_VOICE, DEFAULT_SOUND_TIP_VOICE)?,
        },
        english_themes: match stored.get(ENGLISH_THEMES) {
            Some(text) => decode_text_list(text),
            None => DEFAULT_ENGLISH_THEMES.iter().map(|theme| theme.to_string()).collect(),
        },
        word_list_years: read_word_list_years(stored, student)?,
    })
}
