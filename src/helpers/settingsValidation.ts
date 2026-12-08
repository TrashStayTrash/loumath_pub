import type { TextKey } from "../locales/fr";
import type { StudentSettingsInput } from "../types/settings";

export const NUMBER_VALUE_MIN = 1;
export const NUMBER_VALUE_MAX = 1000;
/** Assumed bounds, to confirm with the client. */
export const WORDS_PER_LEVEL_MIN = 2;
export const WORDS_PER_LEVEL_MAX = 10;
export const LEVEL_COUNT = 5;

function isIntegerWithin(value: unknown, minimum: number, maximum: number): boolean {
  return typeof value === "number" && Number.isInteger(value) && value >= minimum && value <= maximum;
}

function areLevelValuesValid(values: unknown[], minimum: number, maximum: number): boolean {
  return values.length === LEVEL_COUNT && values.every((value) => isIntegerWithin(value, minimum, maximum));
}

/** Same rules as the server. Returns the text keys of the friendly messages (empty when valid). */
export function validateSettings(settings: StudentSettingsInput): TextKey[] {
  const problems: TextKey[] = [];
  if (!areLevelValuesValid(settings.number_levels, NUMBER_VALUE_MIN, NUMBER_VALUE_MAX)) {
    problems.push("settingsRules.numberLevelsInvalid");
  }
  if (!areLevelValuesValid(settings.words_per_level, WORDS_PER_LEVEL_MIN, WORDS_PER_LEVEL_MAX)) {
    problems.push("settingsRules.wordsPerLevelInvalid");
  }
  return problems;
}
