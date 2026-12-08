use serde::Deserialize;

/// One answered exercise sent by the screen.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordExerciseDto {
    pub game_code: String,
    pub partie_no: i64,
    pub niveau: i64,
    pub serie_no: i64,
    pub exercice_no: i64,
    pub enonce: String,
    pub reponse_donnee: Option<String>,
    pub bonne_reponse: String,
    pub explication: Option<String>,
    pub reussi: bool,
    pub temps_ms: Option<i64>,
}
