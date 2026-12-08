//! Server-side validation of setting values.
use crate::error::AppError;

pub const MIN_NUMBER_LEVEL: i64 = 1;
pub const MAX_NUMBER_LEVEL: i64 = 1000;
pub const MIN_WORDS_PER_LEVEL: i64 = 2;
pub const MAX_WORDS_PER_LEVEL: i64 = 10;
pub const MIN_WORD_LIST_YEAR: i64 = 1;
pub const MAX_WORD_LIST_YEAR: i64 = 6;

pub const CARDS_MODES: [&str; 2] = ["toutes_jusqu_a_10", "selon_niveau"];
pub const LETTERS_USED_OPTIONS: [&str; 3] = ["alphabet_complet", "a_f", "a_m"];
pub const LETTERS_CASE_OPTIONS: [&str; 3] = ["majuscules", "minuscules", "melangees"];
pub const ENGLISH_THEME_NAMES: [&str; 10] = [
    "animaux", "ecole", "maison", "outils", "couleurs", "nombres", "nourriture", "corps",
    "vetements", "famille",
];

fn validate_range(label: &str, value: i64, minimum: i64, maximum: i64) -> Result<(), AppError> {
    if (minimum..=maximum).contains(&value) {
        Ok(())
    } else {
        Err(AppError::Validation(format!("{label} doit être entre {minimum} et {maximum}")))
    }
}

pub fn validate_number_level(value: i64) -> Result<(), AppError> {
    validate_range("la valeur de N", value, MIN_NUMBER_LEVEL, MAX_NUMBER_LEVEL)
}

pub fn validate_words_per_level(value: i64) -> Result<(), AppError> {
    validate_range("le nombre de mots", value, MIN_WORDS_PER_LEVEL, MAX_WORDS_PER_LEVEL)
}

pub fn validate_option(label: &str, value: &str, allowed: &[&str]) -> Result<(), AppError> {
    if allowed.contains(&value) {
        Ok(())
    } else {
        Err(AppError::Validation(format!("{label} : choix inconnu « {value} »")))
    }
}

pub fn validate_english_themes(themes: &[String]) -> Result<(), AppError> {
    for theme in themes {
        validate_option("thème d’anglais", theme, &ENGLISH_THEME_NAMES)?;
    }
    Ok(())
}

pub fn validate_word_list_years(years: &[i64]) -> Result<(), AppError> {
    for year in years {
        validate_range("la liste de mots", *year, MIN_WORD_LIST_YEAR, MAX_WORD_LIST_YEAR)?;
    }
    Ok(())
}

/// Game codes must exist in the `jeu` table.
pub fn validate_game_code(known_codes: &[String], code: &str) -> Result<(), AppError> {
    if known_codes.iter().any(|known| known == code) {
        Ok(())
    } else {
        Err(AppError::Validation(format!("jeu inconnu : {code}")))
    }
}
