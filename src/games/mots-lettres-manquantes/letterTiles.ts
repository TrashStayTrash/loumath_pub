import { ALPHABET, shuffleLetters, type RandomSource } from "../../helpers/alphabet";

/** Letters that look the same without accents: a wrong accent is a good wrong choice. */
const ACCENT_FAMILIES = ["aàâä", "eéèêë", "iîï", "oôö", "uùûü", "cç", "yÿ"];
const DISTRACTORS_BY_LEVEL = [2, 2, 3, 3, 4];

function accentCousins(letter: string): string[] {
  const family = ACCENT_FAMILIES.find((candidate) => candidate.includes(letter));
  return family === undefined ? [] : [...family].filter((cousin) => cousin !== letter);
}

/** The missing letters plus a few wrong letters, shuffled. Accent cousins come first among the wrong letters. */
export function buildTiles(missingLetters: readonly string[], effectiveLevel: number, random: RandomSource): string[] {
  const distractorCount = DISTRACTORS_BY_LEVEL[effectiveLevel - 1];
  const taken = new Set(missingLetters);
  const cousins = shuffleLetters(missingLetters.flatMap(accentCousins), random).filter((letter) => !taken.has(letter));
  const others = shuffleLetters(ALPHABET.filter((letter) => !taken.has(letter) && !cousins.includes(letter)), random);
  const distractors = [...new Set([...cousins, ...others])].slice(0, distractorCount);
  return shuffleLetters([...missingLetters, ...distractors], random);
}

/** True when a letter carries an accent or is a ligature. */
export function isSpecialLetter(letter: string): boolean {
  return !ALPHABET.includes(letter);
}
