//! SQL condition keeping only the games enabled for one student.
//! An absent `jeux.<code>` row means enabled; only a stored disabled value hides a game.

use crate::settings::setting_keys::GAME_PREFIX;
use crate::settings::setting_values::encode_bool;

/// Condition on table alias `j` (jeu). Needs named parameters `:student_id`, `:game_prefix`, `:disabled_value`.
pub const ENABLED_GAME_CONDITION: &str = "NOT EXISTS (SELECT 1 FROM parametre setting \
     WHERE setting.enfant_id = :student_id AND setting.cle = :game_prefix || j.code \
     AND setting.valeur = :disabled_value AND setting.deleted_at IS NULL)";

pub fn game_prefix() -> &'static str {
    GAME_PREFIX
}

pub fn disabled_value() -> String {
    encode_bool(false)
}
