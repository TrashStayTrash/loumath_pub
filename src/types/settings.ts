export type CardsMode = "toutes_jusqu_a_10" | "selon_niveau";
export type LettersUsed = "alphabet_complet" | "a_f" | "a_m";
export type LettersCase = "majuscules" | "minuscules" | "melangees";

export interface GameSetting {
  code: string;
  matiere: string;
  nom: string;
  enabled: boolean;
}

export interface HelpSettings {
  read_aloud: boolean;
  tap_to_place: boolean;
  count_dots: boolean;
  hint_after_errors: boolean;
  stopwatch: boolean;
}

export interface SoundSettings {
  error_sound: boolean;
  tip_voice: boolean;
}

export interface StudentSettings {
  student_id: number;
  number_levels: number[];
  cards_mode: CardsMode;
  letters_used: LettersUsed;
  letters_case: LettersCase;
  words_per_level: number[];
  games: GameSetting[];
  help: HelpSettings;
  sound: SoundSettings;
  english_themes: string[];
  word_list_years: number[];
}

/** What the save command receives: the settings without student id and game labels. */
export interface StudentSettingsInput {
  number_levels: number[];
  cards_mode: CardsMode;
  letters_used: LettersUsed;
  letters_case: LettersCase;
  words_per_level: number[];
  games: { code: string; enabled: boolean }[];
  help: HelpSettings;
  sound: SoundSettings;
  english_themes: string[];
  word_list_years: number[];
}
