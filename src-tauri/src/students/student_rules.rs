use crate::error::AppError;

pub const FIRST_NAME_MAX_LENGTH: usize = 30;
pub const STUDY_YEAR_MIN: i64 = 1;
pub const STUDY_YEAR_MAX: i64 = 6;

/// Returns the trimmed first name, or a validation error (empty or too long).
pub fn validate_first_name(first_name: &str) -> Result<String, AppError> {
    let trimmed = first_name.trim();
    if trimmed.is_empty() {
        return Err(AppError::Validation("Le prénom est vide".into()));
    }
    if trimmed.chars().count() > FIRST_NAME_MAX_LENGTH {
        return Err(AppError::Validation(format!(
            "Le prénom dépasse {FIRST_NAME_MAX_LENGTH} caractères"
        )));
    }
    Ok(trimmed.to_string())
}

/// Checks the study year is between 1 and 6.
pub fn validate_study_year(study_year: i64) -> Result<(), AppError> {
    if !(STUDY_YEAR_MIN..=STUDY_YEAR_MAX).contains(&study_year) {
        return Err(AppError::Validation(format!(
            "L'année d'étude doit être entre {STUDY_YEAR_MIN} et {STUDY_YEAR_MAX}"
        )));
    }
    Ok(())
}
