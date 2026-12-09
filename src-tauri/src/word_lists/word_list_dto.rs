use rusqlite::Row;
use serde::Serialize;

/// One custom dictation list with its words, shared by study year.
#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WordListDto {
    pub id: i64,
    pub study_year: i64,
    pub name: String,
    pub is_primary: bool,
    pub words: Vec<String>,
}

/// Maps a row selected as `id, annee_etude, nom, principale` (words filled later).
pub fn word_list_from_row(row: &Row<'_>) -> rusqlite::Result<WordListDto> {
    Ok(WordListDto {
        id: row.get(0)?,
        study_year: row.get(1)?,
        name: row.get(2)?,
        is_primary: row.get::<_, i64>(3)? == 1,
        words: Vec::new(),
    })
}
