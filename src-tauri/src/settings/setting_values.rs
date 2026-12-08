//! Text encoding of setting values in `parametre.valeur`.
use crate::error::AppError;

const LIST_SEPARATOR: &str = ",";
const TRUE_TEXT: &str = "1";
const FALSE_TEXT: &str = "0";

pub fn encode_bool(value: bool) -> String {
    (if value { TRUE_TEXT } else { FALSE_TEXT }).to_string()
}

pub fn decode_bool(key: &str, text: &str) -> Result<bool, AppError> {
    match text {
        TRUE_TEXT => Ok(true),
        FALSE_TEXT => Ok(false),
        _ => Err(invalid_value(key, text)),
    }
}

pub fn decode_integer(key: &str, text: &str) -> Result<i64, AppError> {
    text.parse().map_err(|_| invalid_value(key, text))
}

pub fn encode_list<T: ToString>(values: &[T]) -> String {
    values.iter().map(ToString::to_string).collect::<Vec<_>>().join(LIST_SEPARATOR)
}

pub fn decode_text_list(text: &str) -> Vec<String> {
    text.split(LIST_SEPARATOR).filter(|part| !part.is_empty()).map(str::to_string).collect()
}

pub fn decode_integer_list(key: &str, text: &str) -> Result<Vec<i64>, AppError> {
    decode_text_list(text).iter().map(|part| decode_integer(key, part)).collect()
}

fn invalid_value(key: &str, text: &str) -> AppError {
    AppError::Validation(format!("valeur enregistrée invalide pour {key} : {text}"))
}
