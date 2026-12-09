import { readText } from "../../helpers/readText";
import { wordsForSelectedYears } from "../../data/words/wordsByYear";

const LIGATURES: Record<string, string> = { "œ": "oe", "æ": "ae" };
const PLAIN_LETTERS = /^[a-z]+$/;

export interface PoolWord {
  word: string;
  /** Lower case letters a to z only: accents and ligatures folded away. */
  key: string;
}

/** The word without accents or ligatures, such as "cœur" becomes "coeur". */
export function foldWord(word: string): string {
  const withoutLigatures = word.toLowerCase().replace(/[œæ]/g, (ligature) => LIGATURES[ligature]);
  return withoutLigatures.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** French order of two words (accents and ligatures follow the French collation). */
export function compareWords(first: string, second: string): number {
  return first.localeCompare(second, "fr");
}

/** Plain-letter words of the chosen years without two words that fold to the same key. Throws when no list is chosen. */
export function buildWordPool(wordListYears: readonly number[]): PoolWord[] {
  const words = wordsForSelectedYears(wordListYears);
  if (words.length === 0) throw new Error(readText("motsOrdreAlphabetique.errorNoList"));
  const seenKeys = new Set<string>();
  const pool: PoolWord[] = [];
  for (const word of words) {
    const key = foldWord(word);
    if (!PLAIN_LETTERS.test(key) || seenKeys.has(key)) continue;
    seenKeys.add(key);
    pool.push({ word, key });
  }
  return pool;
}
