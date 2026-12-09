use rusqlite::{params, Connection};

use crate::error::AppError;
use crate::word_lists::word_list_dto::{word_list_from_row, WordListDto};

const NOW: &str = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

/// Reads the live lists of a study year with their words in order.
pub fn load_lists_for_year(conn: &Connection, study_year: i64) -> Result<Vec<WordListDto>, AppError> {
    let mut statement = conn.prepare(
        "SELECT id, annee_etude, nom, principale FROM liste_dictee \
         WHERE annee_etude = ?1 AND deleted_at IS NULL ORDER BY nom COLLATE NOCASE",
    )?;
    let mut lists = statement
        .query_map([study_year], word_list_from_row)?
        .collect::<Result<Vec<_>, _>>()?;
    for list in &mut lists {
        list.words = load_words(conn, list.id)?;
    }
    Ok(lists)
}

fn load_words(conn: &Connection, list_id: i64) -> Result<Vec<String>, AppError> {
    let mut statement = conn.prepare(
        "SELECT mot FROM mot_dictee WHERE liste_dictee_id = ?1 AND deleted_at IS NULL ORDER BY position",
    )?;
    let words = statement.query_map([list_id], |row| row.get(0))?.collect::<Result<Vec<String>, _>>()?;
    Ok(words)
}

/// Returns the live list, or a not-found error.
pub fn load_list(conn: &Connection, list_id: i64) -> Result<WordListDto, AppError> {
    let mut list = conn
        .query_row(
            "SELECT id, annee_etude, nom, principale FROM liste_dictee WHERE id = ?1 AND deleted_at IS NULL",
            [list_id],
            word_list_from_row,
        )
        .map_err(|err| match err {
            rusqlite::Error::QueryReturnedNoRows => {
                AppError::NotFound { table: "liste_dictee", id: list_id }
            }
            other => AppError::Database(other),
        })?;
    list.words = load_words(conn, list_id)?;
    Ok(list)
}

/// Rejects a name already used (case-insensitive) in the same year by another live list.
pub fn ensure_name_available(
    conn: &Connection,
    study_year: i64,
    name: &str,
    excluded_list_id: i64,
) -> Result<(), AppError> {
    let taken: i64 = conn.query_row(
        "SELECT COUNT(*) FROM liste_dictee WHERE annee_etude = ?1 AND deleted_at IS NULL \
         AND id <> ?3 AND lower(nom) = lower(?2)",
        params![study_year, name, excluded_list_id],
        |row| row.get(0),
    )?;
    if taken > 0 {
        return Err(AppError::Validation("Une liste porte déjà ce nom pour cette année".into()));
    }
    Ok(())
}

/// Soft-deletes the current words of a list, then inserts the new ones in order.
pub fn replace_words(conn: &Connection, list_id: i64, words: &[String]) -> Result<(), AppError> {
    conn.execute(
        &format!(
            "UPDATE mot_dictee SET deleted_at = {NOW}, updated_at = {NOW} \
             WHERE liste_dictee_id = ?1 AND deleted_at IS NULL"
        ),
        [list_id],
    )?;
    for (position, word) in words.iter().enumerate() {
        conn.execute(
            "INSERT INTO mot_dictee (liste_dictee_id, mot, position) VALUES (?1, ?2, ?3)",
            params![list_id, word, position as i64],
        )?;
    }
    Ok(())
}
