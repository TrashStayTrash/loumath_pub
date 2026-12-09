use crate::error::AppError;

pub const NAME_MAX_LENGTH: usize = 30;
pub const WORD_MAX_LENGTH: usize = 40;
pub const WORDS_MIN: usize = 3;
pub const WORDS_MAX: usize = 20;

const ACCENTED_LETTERS: &str = "àâäçéèêëîïôöùûüÿœæ";

/// Returns the trimmed list name, or a validation error (empty or too long).
pub fn validate_list_name(name: &str) -> Result<String, AppError> {
    let trimmed = name.trim();
    if trimmed.is_empty() {
        return Err(AppError::Validation("Le nom de la liste est vide".into()));
    }
    if trimmed.chars().count() > NAME_MAX_LENGTH {
        return Err(AppError::Validation(format!(
            "Le nom de la liste dépasse {NAME_MAX_LENGTH} caractères"
        )));
    }
    Ok(trimmed.to_string())
}

fn is_letter(character: char) -> bool {
    character.is_ascii_lowercase() || ACCENTED_LETTERS.contains(character)
}

fn is_allowed_character(character: char) -> bool {
    is_letter(character) || matches!(character, '-' | ' ' | '\'')
}

/// True when every apostrophe sits between two letters and every hyphen
/// is neither first, last, doubled, nor next to a space or apostrophe.
fn has_valid_separators(characters: &[char]) -> bool {
    characters.iter().enumerate().all(|(index, &character)| {
        let before = index.checked_sub(1).map(|position| characters[position]);
        let after = characters.get(index + 1).copied();
        match character {
            '\'' => before.is_some_and(is_letter) && after.is_some_and(is_letter),
            '-' => {
                let is_separator = |neighbour: Option<char>| neighbour.is_none_or(|value| matches!(value, '-' | ' ' | '\''));
                !is_separator(before) && !is_separator(after)
            }
            _ => true,
        }
    })
}

/// Trims, lowercases, unifies apostrophes and collapses spaces, then checks
/// characters, separators and length (a word may be a phrase such as "l'arbre").
fn normalise_word(word: &str) -> Result<String, AppError> {
    let unified = word.replace('\u{2019}', "'").to_lowercase();
    let normalised = unified.split_whitespace().collect::<Vec<_>>().join(" ");
    let characters: Vec<char> = normalised.chars().collect();
    let invalid = characters.is_empty()
        || characters.len() > WORD_MAX_LENGTH
        || !characters.iter().all(|&character| is_allowed_character(character))
        || !has_valid_separators(&characters);
    if invalid {
        return Err(AppError::Validation(format!("Le mot « {} » n'est pas valide", word.trim())));
    }
    Ok(normalised)
}

/// Returns the normalised words: 3 to 20, valid characters, no duplicate.
pub fn validate_words(words: &[String]) -> Result<Vec<String>, AppError> {
    if !(WORDS_MIN..=WORDS_MAX).contains(&words.len()) {
        return Err(AppError::Validation(format!(
            "Une liste contient de {WORDS_MIN} à {WORDS_MAX} mots"
        )));
    }
    let mut normalised: Vec<String> = Vec::with_capacity(words.len());
    for word in words {
        let clean = normalise_word(word)?;
        if normalised.contains(&clean) {
            return Err(AppError::Validation(format!("Le mot « {clean} » est en double")));
        }
        normalised.push(clean);
    }
    Ok(normalised)
}
