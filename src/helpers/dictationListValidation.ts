import type { TextKey } from "../locales/fr";
import type { WordList } from "../types/wordLists";

export const MAX_LIST_NAME_LENGTH = 30;
export const MAX_WORD_LENGTH = 40;
export const MIN_LIST_WORDS = 3;
export const MAX_LIST_WORDS = 20;

const LETTER = /[a-zàâäçéèêëîïôöùûüÿœæ]/.source;
// Letter groups joined by exactly one space, hyphen or apostrophe (never at the ends or side by side).
const WORD_PATTERN = new RegExp(`^${LETTER}+(?:[-' ]${LETTER}+)*$`);

/** A validation problem: a locale key and the word it is about, if any. */
export interface ListProblem {
  key: TextKey;
  word?: string;
}

/** Trims, collapses spaces, straightens the apostrophe and lowercases a typed word, as the backend does. */
export function normalizeWord(word: string): string {
  return word.replace(/’/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
}

/** Splits a text with one word per line (blank lines ignored) into normalized words. */
export function splitWords(text: string): string[] {
  return text.split(/\r?\n/).map(normalizeWord).filter((word) => word.length > 0);
}

/** Checks a name against the other lists of the same year (ignoring case); ignoreListId skips the list being renamed. */
export function validateListName(name: string, siblings: WordList[], ignoreListId?: number): ListProblem | null {
  const trimmed = name.trim();
  if (trimmed.length === 0) return { key: "dictationLists.validation.nameEmpty" };
  if (trimmed.length > MAX_LIST_NAME_LENGTH) return { key: "dictationLists.validation.nameTooLong" };
  const taken = siblings.some(
    (list) => list.id !== ignoreListId && list.name.trim().toLowerCase() === trimmed.toLowerCase(),
  );
  return taken ? { key: "dictationLists.validation.nameTaken" } : null;
}

function isValidWord(word: string): boolean {
  return word.length <= MAX_WORD_LENGTH && WORD_PATTERN.test(word);
}

/** Checks the words (already normalized) and returns the first problem found. */
export function validateWords(words: string[]): ListProblem | null {
  if (words.length < MIN_LIST_WORDS) return { key: "dictationLists.validation.tooFewWords" };
  if (words.length > MAX_LIST_WORDS) return { key: "dictationLists.validation.tooManyWords" };
  const seen = new Set<string>();
  for (const word of words) {
    if (!isValidWord(word)) return { key: "dictationLists.validation.badCharacters", word };
    if (seen.has(word)) return { key: "dictationLists.validation.duplicateWord", word };
    seen.add(word);
  }
  return null;
}
