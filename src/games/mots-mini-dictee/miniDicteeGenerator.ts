import type { RandomSource } from "../../helpers/shuffle";
import { pickUnusedItem } from "../../helpers/pickUnusedItem";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { wordsForSelectedYears } from "../../data/words/wordsByYear";
import { dictationLetters } from "../../helpers/dictationAnswer";
import { dictationWordsForLevel, LAST_LEVEL_WITH_HINT } from "../../helpers/dictationWords";
import { miniDicteeCandidates } from "../../helpers/dictationWordMix";

function explain(word: string): string {
  return readText("miniDictee.explanation", { word, letters: dictationLetters(word).join(", ") });
}

/** The engine redraws an exercise identical to the previous one (isSameAsPrevious), so the generator does not track it. */
export function generateMiniDicteeExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const lists = { primaryWords: context.primaryListWords, otherListsWords: context.otherListsWords };
  const hasCustomWords = lists.primaryWords.length + lists.otherListsWords.length > 0;
  const words = wordsForSelectedYears(context.wordListYears);
  if (words.length === 0 && !hasCustomWords) throw new Error(readText("miniDictee.errorNoList"));
  const ministryCandidates = dictationWordsForLevel(words, context.effectiveLevel);
  const candidates = miniDicteeCandidates(ministryCandidates, lists, random);
  if (candidates.length === 0) throw new Error(readText("miniDictee.errorTooFewWords"));
  const word = pickUnusedItem(candidates, (item) => item, context.usedItemKeys, random);
  return {
    statement: { word, hasHint: context.effectiveLevel <= LAST_LEVEL_WITH_HINT },
    rightAnswer: word,
    itemKey: word,
    explanation: explain(word),
  };
}
