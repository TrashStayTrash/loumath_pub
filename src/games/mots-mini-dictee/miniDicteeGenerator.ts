import type { RandomSource } from "../../helpers/shuffle";
import { pickUnusedItem } from "../../helpers/pickUnusedItem";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { wordsForSelectedYears } from "../../data/words/wordsByYear";
import { dictationWordsForLevel } from "./dictationWords";

/** Levels 1 and 2 give a hint: number of letters and first letter. */
export const LAST_LEVEL_WITH_HINT = 2;

function explain(word: string): string {
  return readText("miniDictee.explanation", { word, letters: [...word].join(", ") });
}

/** The engine redraws an exercise identical to the previous one (isSameAsPrevious), so the generator does not track it. */
export function generateMiniDicteeExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const words = wordsForSelectedYears(context.wordListYears);
  if (words.length === 0) throw new Error(readText("miniDictee.errorNoList"));
  const candidates = dictationWordsForLevel(words, context.effectiveLevel);
  if (candidates.length === 0) throw new Error(readText("miniDictee.errorTooFewWords"));
  const word = pickUnusedItem(candidates, (item) => item, context.usedItemKeys, random);
  return {
    statement: { word, hasHint: context.effectiveLevel <= LAST_LEVEL_WITH_HINT },
    rightAnswer: word,
    itemKey: word,
    explanation: explain(word),
  };
}
