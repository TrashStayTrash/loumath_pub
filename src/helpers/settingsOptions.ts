import type { TextKey } from "../locales/fr";
import type { CardsMode, HelpSettings, LettersCase, LettersUsed, SoundSettings } from "../types/settings";

export interface SettingsOption<Value extends string> {
  value: Value;
  textKey: TextKey;
}

export const cardsModeOptions: SettingsOption<CardsMode>[] = [
  { value: "toutes_jusqu_a_10", textKey: "settingsPage.numbers.cards.all" },
  { value: "selon_niveau", textKey: "settingsPage.numbers.cards.byLevel" },
];

export const lettersUsedOptions: SettingsOption<LettersUsed>[] = [
  { value: "alphabet_complet", textKey: "settingsPage.letters.used.all" },
  { value: "a_f", textKey: "settingsPage.letters.used.aToF" },
  { value: "a_m", textKey: "settingsPage.letters.used.aToM" },
];

export const lettersCaseOptions: SettingsOption<LettersCase>[] = [
  { value: "majuscules", textKey: "settingsPage.letters.case.upper" },
  { value: "minuscules", textKey: "settingsPage.letters.case.lower" },
  { value: "melangees", textKey: "settingsPage.letters.case.mixed" },
];

/** Same names and order as the server and the mock. */
export const englishThemeCodes = [
  "animaux", "ecole", "maison", "outils", "couleurs",
  "nombres", "nourriture", "corps", "vetements", "famille",
] as const;

export const wordListYears = [1, 2, 3, 4, 5, 6] as const;

export const soundSwitches: { id: string; field: keyof SoundSettings }[] = [
  { id: "error", field: "error_sound" },
  { id: "voice", field: "tip_voice" },
];

export const comfortSwitches: { id: string; field: keyof HelpSettings }[] = [
  { id: "read", field: "read_aloud" },
  { id: "touch", field: "tap_to_place" },
  { id: "dots", field: "count_dots" },
  { id: "hint", field: "hint_after_errors" },
  { id: "timer", field: "stopwatch" },
];
