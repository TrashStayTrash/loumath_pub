use serde::Serialize;

/// One failed exercise that the mistakes mini-game can replay.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FailedExerciseDto {
    pub game_code: String,
    pub enonce: String,
    pub bonne_reponse: String,
    pub explication: Option<String>,
    pub niveau: i64,
}
