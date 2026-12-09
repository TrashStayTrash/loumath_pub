import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import type { RandomSource } from "../../helpers/alphabet";
import { wordsForSelectedYears } from "../../data/words/wordsByYear";
import { planGaps, wordsForLevel } from "./gapPlan";
import { buildTiles, isSpecialLetter } from "./letterTiles";

export const LETTER_SEPARATOR = ",";

function explain(word: string, missing: string[], sound: string | null): string {
  const spelling = readText("motsLettresManquantes.explanation.word", { word });
  const detail = sound !== null && missing.length === sound.length
    ? readText("motsLettresManquantes.explanation.sound", { sound })
    : readText("motsLettresManquantes.explanation.letters", { letters: missing.join(", ") });
  const accent = missing.some(isSpecialLetter) ? ` ${readText("motsLettresManquantes.explanation.accent")}` : "";
  return `${spelling} ${detail}${accent}`;
}

export function generateMissingLettersExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const words = wordsForSelectedYears(context.wordListYears);
  if (words.length === 0) throw new Error(readText("motsLettresManquantes.errorNoList"));
  const candidates = wordsForLevel(words, effectiveLevel);
  if (candidates.length === 0) throw new Error(readText("motsLettresManquantes.errorTooFewWords"));
  const word = candidates[Math.floor(random() * candidates.length)];
  const letters = [...word];
  const { gaps, sound } = planGaps(word, effectiveLevel, random);
  const missing = gaps.map((position) => letters[position]);
  return {
    statement: { word, letters, gaps, tiles: buildTiles(missing, effectiveLevel, random) },
    rightAnswer: missing.join(LETTER_SEPARATOR),
    explanation: explain(word, missing, sound),
  };
}
