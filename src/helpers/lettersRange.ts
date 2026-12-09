import { ALPHABET } from "./alphabet";
import type { LettersCase, LettersUsed } from "../types/settings";
import type { RandomSource } from "./shuffle";

const LAST_INDEX_BY_RANGE: Record<LettersUsed, number> = {
  alphabet_complet: ALPHABET.length - 1,
  a_f: 5,
  a_m: 12,
};
const UPPER_CASE_PROBABILITY = 0.5;

/**
 * Last alphabet index a game may use: the smaller of the level limit and the chosen range,
 * widened to the smallest valid range when the exercise needs at least `minimumCount` letters.
 */
export function lastLetterIndex(lettersUsed: LettersUsed, minimumCount: number, levelLastIndex: number = ALPHABET.length - 1): number {
  const allowed = Math.min(levelLastIndex, LAST_INDEX_BY_RANGE[lettersUsed]);
  return Math.max(allowed, minimumCount - 1);
}

/** Letters a to the given index. */
export function lettersUpTo(lastIndex: number): string[] {
  return ALPHABET.slice(0, lastIndex + 1);
}

/** Shows a letter in the case chosen by the parent; the same call must be used for answers and choices. */
export function showLetter(letter: string, lettersCase: LettersCase, random: RandomSource): string {
  if (lettersCase === "majuscules") return letter.toUpperCase();
  if (lettersCase === "minuscules") return letter.toLowerCase();
  return random() < UPPER_CASE_PROBABILITY ? letter.toUpperCase() : letter.toLowerCase();
}
