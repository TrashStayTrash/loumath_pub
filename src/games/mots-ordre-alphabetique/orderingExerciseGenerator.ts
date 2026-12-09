import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { shuffleLetters, type RandomSource } from "../../helpers/alphabet";
import { selectWords, type SelectionPlan } from "./wordSelection";
import { buildWordPool, compareWords, type PoolWord } from "./wordPool";

export type OrderingDirection = "ascending" | "descending";

const FIRST_LEVEL_WITH_BOTH_DIRECTIONS = 2;
const FAR_LETTERS_LEVEL = 1;
const NEIGHBOUR_LEVEL = 3;
const SHARED_LETTER_LEVEL = 4;
const FAR_LETTER_GAP = 6;
const NEIGHBOUR_WINDOW_MARGIN = 3;
const MAXIMUM_SHUFFLE_ATTEMPTS = 10;
const WORD_SEPARATOR = ",";
const DESCENDING_PROBABILITY = 0.5;

function planFor(effectiveLevel: number, wordCount: number): SelectionPlan {
  return {
    minimumGap: effectiveLevel <= FAR_LETTERS_LEVEL ? FAR_LETTER_GAP : 1,
    window: effectiveLevel >= NEIGHBOUR_LEVEL ? wordCount + NEIGHBOUR_WINDOW_MARGIN : null,
    sharedLetterCount: effectiveLevel >= SHARED_LETTER_LEVEL ? 1 : 0,
  };
}

function shuffleAwayFromAnswer(words: string[], answer: string[], random: RandomSource): string[] {
  for (let attempt = 0; attempt < MAXIMUM_SHUFFLE_ATTEMPTS; attempt++) {
    const shuffled = shuffleLetters(words, random);
    if (shuffled.join(WORD_SEPARATOR) !== answer.join(WORD_SEPARATOR)) return shuffled;
  }
  return [...answer.slice(1), answer[0]];
}

function explain(ordered: PoolWord[], direction: OrderingDirection, hasSharedLetter: boolean): string {
  const letters = ordered.map((entry) => entry.key[0].toUpperCase()).join(", ");
  const text = readText(`motsOrdreAlphabetique.explanation.${direction}`, { letters, words: ordered.map((entry) => entry.word).join(", ") });
  if (!hasSharedLetter) return text;
  const sharedLetter = ordered.find((entry, index) => ordered.some((other, otherIndex) => otherIndex !== index && other.key[0] === entry.key[0]))?.key[0] ?? "";
  const pair = ordered.filter((entry) => entry.key[0] === sharedLetter).map((entry) => entry.word);
  return `${text} ${readText("motsOrdreAlphabetique.explanation.shared", { first: pair[0], second: pair[1] })}`;
}

export function generateOrderingExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const wordCount = context.wordsPerLevel[effectiveLevel - 1];
  if (wordCount === undefined) throw new Error(readText("motsOrdreAlphabetique.errorNoWordCount", { level: effectiveLevel }));
  const plan = planFor(effectiveLevel, wordCount);
  const picked = selectWords(buildWordPool(context.wordListYears), wordCount, plan, random);
  const direction: OrderingDirection = effectiveLevel >= FIRST_LEVEL_WITH_BOTH_DIRECTIONS && random() < DESCENDING_PROBABILITY ? "descending" : "ascending";
  const ascending = [...picked].sort((first, second) => compareWords(first.word, second.word));
  const ordered = direction === "ascending" ? ascending : [...ascending].reverse();
  const answer = ordered.map((entry) => entry.word);
  return {
    statement: { words: shuffleAwayFromAnswer(answer, answer, random), direction, sharedLetter: plan.sharedLetterCount > 0 },
    rightAnswer: answer.join(WORD_SEPARATOR),
    explanation: explain(ordered, direction, plan.sharedLetterCount > 0),
  };
}
