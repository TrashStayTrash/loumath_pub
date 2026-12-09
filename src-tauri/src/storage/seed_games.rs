use rusqlite::{params, Connection};

use crate::db::with_transaction;
use crate::error::AppError;

/// (subject, game key, name) in mock order.
const GAMES: &[(&str, &str, &str)] = &[
    ("nombres", "compter", "Compter"),
    ("nombres", "mets_en_ordre", "Mets en ordre"),
    ("nombres", "plus_petit_ou_plus_grand", "Plus petit ou plus grand"),
    ("nombres", "compare", "Compare"),
    ("nombres", "avant_et_apres", "Avant et après"),
    ("nombres", "additions", "Additions"),
    ("nombres", "soustractions", "Soustractions"),
    ("nombres", "problemes_addition", "Problèmes d’addition"),
    ("nombres", "problemes_soustraction", "Problèmes de soustraction"),
    ("nombres", "monnaie", "La monnaie"),
    ("nombres", "dizaines_et_unites", "Dizaines et unités"),
    ("nombres", "droite_numerique", "Droite numérique"),
    ("nombres", "suites", "Suites à compléter"),
    ("nombres", "pair_impair", "Pair ou impair"),
    ("nombres", "heure", "L’heure"),
    ("nombres", "memoire_calculs", "Mémoire des calculs"),
    ("lettres", "avant_et_apres", "Avant et après"),
    ("lettres", "lettre_manquante", "Lettre manquante"),
    ("lettres", "son_mystere", "Le son mystère"),
    ("mots", "ordre_alphabetique", "Ordre alphabétique"),
    ("mots", "lettres_manquantes", "Lettres manquantes"),
    ("mots", "syllabes", "Syllabes à assembler"),
    ("mots", "phrase_melangee", "Phrase mélangée"),
    ("mots", "un_ou_une", "Un ou une"),
    ("mots", "mini_dictee", "Mini-dictée"),
    ("mots", "dictee_semaine", "Pratique dictée de la semaine"),
    ("anglais", "images_et_mots", "Images et mots"),
    ("anglais", "memoire_mot_image", "Mémoire mot-image"),
];

/// Inserts the 28 games, keyed on `code`; safe to run at every startup.
pub fn seed(conn: &mut Connection) -> Result<(), AppError> {
    with_transaction(conn, |tx| {
        for (subject, key, name) in GAMES {
            tx.execute(
                r#"INSERT OR IGNORE INTO "jeu" ("code", "matiere", "nom", "sync_status") VALUES (?1, ?2, ?3, 1)"#,
                params![format!("{subject}.{key}"), subject, name],
            )?;
        }
        Ok(())
    })
}
