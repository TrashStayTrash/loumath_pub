use rusqlite::Row;
use serde::Serialize;

/// One student profile as shown to the UI.
#[derive(Debug, Serialize)]
pub struct StudentDto {
    pub id: i64,
    pub prenom: String,
    pub annee_etude: i64,
}

/// Maps a row selected as `id, prenom, annee_etude` to a StudentDto.
pub fn student_from_row(row: &Row<'_>) -> rusqlite::Result<StudentDto> {
    Ok(StudentDto { id: row.get(0)?, prenom: row.get(1)?, annee_etude: row.get(2)? })
}
