import { dictationLetters, isFixedCharacter } from "./dictationAnswer";
import { KEYBOARD_LETTERS } from "./keyboardLayout";

const PLAIN_LETTERS = "abcdefghijklmnopqrstuvwxyz";
const SILENT_ENDINGS = "tsxzdp";
const LENGTH_RANGE_BY_LEVEL: readonly (readonly [number, number])[] = [[3, 4], [5, 5], [6, 7], [3, 8], [7, 12]];
const LEVEL_SILENT_LETTERS = 4;
const LEVEL_ACCENTS = 5;

/** Levels 1 and 2 give a hint: number of letters and first letter. */
export const LAST_LEVEL_WITH_HINT = 2;

/** True when every character of the word has a key on the game keyboard. */
export function isTypeableWord(word: string): boolean {
  return [...word].every((character) => KEYBOARD_LETTERS.includes(character));
}

function hasAccent(word: string): boolean {
  return [...word].some((letter) => letter !== "-" && !isFixedCharacter(letter) && !PLAIN_LETTERS.includes(letter));
}

/** Words the child can type with the on-screen keyboard and that fit the level. Duplicates are removed. */
export function dictationWordsForLevel(words: readonly string[], effectiveLevel: number): string[] {
  const [minimum, maximum] = LENGTH_RANGE_BY_LEVEL[effectiveLevel - 1];
  const typeable = [...new Set(words)].filter(isTypeableWord);
  const fitsLength = (word: string) => dictationLetters(word).length >= minimum && dictationLetters(word).length <= maximum;
  if (effectiveLevel === LEVEL_ACCENTS) return typeable.filter((word) => hasAccent(word) || fitsLength(word));
  const fitting = typeable.filter(fitsLength);
  if (effectiveLevel === LEVEL_SILENT_LETTERS) return fitting.filter((word) => SILENT_ENDINGS.includes(word[word.length - 1]));
  return fitting;
}
