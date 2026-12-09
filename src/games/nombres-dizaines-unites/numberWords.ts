import { frNumberWords } from "../../locales/frDizainesUnites";

const FIRST_TENS_WORD = 20;
const SEVENTY = 70;
const EIGHTY = 80;
const NINETY_NINE = 99;
const TEN = 10;
const SOIXANTE_ET_ONZE = 71;

/** Writes 0 to 99 in French letters (vingt et un, soixante-dix, quatre-vingt-onze). */
export function writeNumberInLetters(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value > NINETY_NINE) {
    throw new Error(`Le nombre ${value} ne peut pas être écrit en lettres (0 à 99).`);
  }
  const { zeroToNineteen, tensFromTwenty, and, seventy, eighty } = frNumberWords;
  if (value < FIRST_TENS_WORD) return zeroToNineteen[value];
  const units = value % TEN;
  if (value < SEVENTY) {
    const tensWord = tensFromTwenty[Math.floor(value / TEN) - 2];
    if (units === 0) return tensWord;
    return units === 1 ? `${tensWord} ${and} ${zeroToNineteen[1]}` : `${tensWord}-${zeroToNineteen[units]}`;
  }
  if (value < EIGHTY) {
    return value === SOIXANTE_ET_ONZE
      ? `${seventy} ${and} ${zeroToNineteen[TEN + 1]}`
      : `${seventy}-${zeroToNineteen[value - SEVENTY]}`;
  }
  return value === EIGHTY ? `${eighty}s` : `${eighty}-${zeroToNineteen[value - EIGHTY]}`;
}
