use serde::Serialize;

/// One game card of a subject screen.
#[derive(Debug, Serialize)]
pub struct GameCardDto {
    pub id: String,
    pub nom: String,
    pub niveau: i64,
    pub termine: bool,
    pub crown_count: i64,
    pub star_count: i64,
}

/// Games of one subject plus the subject crown and courage star totals.
#[derive(Debug, Serialize)]
pub struct SubjectGamesDto {
    pub matiere: String,
    pub crown_total: i64,
    pub star_total: i64,
    pub games: Vec<GameCardDto>,
}
