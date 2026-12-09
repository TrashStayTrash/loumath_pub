import type { RandomSource } from "../../helpers/shuffle";
import { pickUnusedItem } from "../../helpers/pickUnusedItem";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { wordsForSelectedYears } from "../../data/words/wordsByYear";
import { dictationLetters } from "../../helpers/dictationAnswer";
import { dictationWordsForLevel, LAST_LEVEL_WITH_HINT } from "../../helpers/dictationWords";
import { weeklyDictationCandidates } from "../../helpers/dictationWordMix";

function explain(word: string): string {
  return readText("miniDictee.explanation", { word, letters: dictationLetters(word).join(", ") });
}

/** Custom words skip the level filter; the Ministry fallback words keep it. */
export function generateDicteeSemaineExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const ministryWords = dictationWordsForLevel(wordsForSelectedYears(context.wordListYears), context.effectiveLevel);
  const lists = { primaryWords: context.primaryListWords, otherListsWords: context.otherListsWords };
  const candidates = weeklyDictationCandidates(context.effectiveLevel, lists, ministryWords, context.usedItemKeys, random);
  if (candidates.length === 0) throw new Error(readText("miniDictee.errorTooFewWords"));
  const word = pickUnusedItem(candidates, (item) => item, context.usedItemKeys, random);
  return {
    statement: { word, hasHint: context.effectiveLevel <= LAST_LEVEL_WITH_HINT },
    rightAnswer: word,
    itemKey: word,
    explanation: explain(word),
  };
}
