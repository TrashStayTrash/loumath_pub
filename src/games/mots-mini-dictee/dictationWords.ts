import { KEYBOARD_LETTERS } from "./keyboardLayout";

const PLAIN_LETTERS = "abcdefghijklmnopqrstuvwxyz";
const SILENT_ENDINGS = "tsxzdp";
const LENGTH_RANGE_BY_LEVEL: readonly (readonly [number, number])[] = [[3, 4], [5, 5], [6, 7], [3, 8], [7, 12]];
const LEVEL_SILENT_LETTERS = 4;
const LEVEL_ACCENTS = 5;

function isTypeable(word: string): boolean {
  return [...word].every((letter) => KEYBOARD_LETTERS.includes(letter));
}

function hasAccent(word: string): boolean {
  return [...word].some((letter) => !PLAIN_LETTERS.includes(letter));
}

/** Words the child can type with the on-screen keyboard and that fit the level. Duplicates are removed. */
export function dictationWordsForLevel(words: readonly string[], effectiveLevel: number): string[] {
  const [minimum, maximum] = LENGTH_RANGE_BY_LEVEL[effectiveLevel - 1];
  const typeable = [...new Set(words)].filter(isTypeable);
  const fitsLength = (word: string) => word.length >= minimum && word.length <= maximum;
  if (effectiveLevel === LEVEL_ACCENTS) return typeable.filter((word) => hasAccent(word) || fitsLength(word));
  const fitting = typeable.filter(fitsLength);
  if (effectiveLevel === LEVEL_SILENT_LETTERS) return fitting.filter((word) => SILENT_ENDINGS.includes(word[word.length - 1]));
  return fitting;
}
