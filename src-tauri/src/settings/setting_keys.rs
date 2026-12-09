//! Names of the `parametre.cle` rows, one per setting.

pub const LEVEL_COUNT: usize = 5;

pub const NUMBER_LEVEL_PREFIX: &str = "n.niveau";
pub const WORDS_LEVEL_PREFIX: &str = "mots.niveau";
pub const CARDS_MODE: &str = "cartes.mode";
pub const LETTERS_USED: &str = "lettres.utilisees";
pub const LETTERS_CASE: &str = "lettres.ecriture";
pub const GAME_PREFIX: &str = "jeux.";
pub const HELP_READ_ALOUD: &str = "aide.lecture";
pub const HELP_TAP_TO_PLACE: &str = "aide.toucher";
pub const HELP_COUNT_DOTS: &str = "aide.points";
pub const HELP_HINT: &str = "aide.indice";
pub const HELP_STOPWATCH: &str = "aide.chrono";
pub const SOUND_ERROR: &str = "son.erreur";
pub const SOUND_TIP_VOICE: &str = "son.voix_conseil";
pub const ENGLISH_THEMES: &str = "anglais.themes";
pub const WORD_LISTS: &str = "mots.listes";

/// Key of the level setting, level from 1 to 5, for example `n.niveau3`.
pub fn level_key(prefix: &str, level: usize) -> String {
    format!("{prefix}{level}")
}

/// Key of the enabled flag of one game, for example `jeux.nombres.compter`.
pub fn game_key(game_code: &str) -> String {
    format!("{GAME_PREFIX}{game_code}")
}
