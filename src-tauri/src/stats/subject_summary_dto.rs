use serde::Serialize;

/// Totals for one subject for the active student.
#[derive(Debug, Serialize)]
pub struct SubjectSummaryDto {
    pub matiere: String,
    pub game_count: i64,
    pub finished_count: i64,
    pub crown_total: i64,
    pub star_total: i64,
}
