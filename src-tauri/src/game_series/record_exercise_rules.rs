//! Validation of one recorded exercise (no database access).
use crate::error::AppError;
use crate::game_series::game_series_constants::*;
use crate::game_series::record_exercise_dto::RecordExerciseDto;

pub fn validate_exercise(exercise: &RecordExerciseDto) -> Result<(), AppError> {
    if exercise.niveau < FIRST_LEVEL || exercise.niveau > LAST_LEVEL {
        return Err(AppError::Validation("Le niveau doit être entre 1 et 5.".into()));
    }
    if exercise.exercice_no < FIRST_EXERCISE_NUMBER || exercise.exercice_no > EXERCISES_PER_SERIES {
        return Err(AppError::Validation("Le numéro d'exercice doit être entre 1 et 10.".into()));
    }
    if exercise.partie_no < FIRST_PART_NUMBER || exercise.serie_no < FIRST_SERIES_NUMBER {
        return Err(AppError::Validation("Numéro de partie ou de série invalide.".into()));
    }
    if exercise.enonce.trim().is_empty() || serde_json::from_str::<serde_json::Value>(&exercise.enonce).is_err() {
        return Err(AppError::Validation("L'énoncé doit être un JSON non vide.".into()));
    }
    if exercise.bonne_reponse.trim().is_empty() {
        return Err(AppError::Validation("La bonne réponse est obligatoire.".into()));
    }
    if exercise.reussi && exercise.reponse_donnee.is_some() {
        return Err(AppError::Validation("Un exercice réussi n'a pas de mauvaise réponse.".into()));
    }
    if exercise.temps_ms.is_some_and(|time| time < 0) {
        return Err(AppError::Validation("Le temps ne peut pas être négatif.".into()));
    }
    Ok(())
}
