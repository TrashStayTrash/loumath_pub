//! Every default value. A missing `parametre` row means the default.

pub const DEFAULT_NUMBER_LEVELS: [i64; 5] = [10, 20, 50, 100, 1000];
pub const DEFAULT_WORDS_PER_LEVEL: [i64; 5] = [3, 4, 5, 6, 8];
pub const DEFAULT_CARDS_MODE: &str = "toutes_jusqu_a_10";
pub const DEFAULT_LETTERS_USED: &str = "alphabet_complet";
pub const DEFAULT_LETTERS_CASE: &str = "majuscules";
pub const DEFAULT_GAME_ENABLED: bool = true;
pub const DEFAULT_HELP_READ_ALOUD: bool = true;
pub const DEFAULT_HELP_TAP_TO_PLACE: bool = true;
pub const DEFAULT_HELP_COUNT_DOTS: bool = true;
pub const DEFAULT_HELP_HINT: bool = false;
pub const DEFAULT_HELP_STOPWATCH: bool = false;
pub const DEFAULT_SOUND_ERROR: bool = true;
pub const DEFAULT_SOUND_TIP_VOICE: bool = true;
pub const DEFAULT_ENGLISH_THEMES: [&str; 6] =
    ["animaux", "ecole", "maison", "outils", "couleurs", "nombres"];
pub const FIRST_STUDY_YEAR: i64 = 1;
