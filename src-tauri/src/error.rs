use serde::{Serialize, Serializer};

#[derive(Debug, thiserror::Error)]
pub enum AppError {
    #[error("{table} {id} introuvable")]
    NotFound { table: &'static str, id: i64 },
    #[error("{0}")]
    Validation(String),
    #[error("{0}")]
    Other(String),
    #[error(transparent)]
    Database(#[from] rusqlite::Error),
}

impl Serialize for AppError {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(&self.to_string())
    }
}
