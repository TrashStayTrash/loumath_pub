import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { shuffle, type RandomSource } from "../../helpers/shuffle";

export type OrdreDirection = "ascending" | "descending";

/** Cards per effective level (plan: 5, 6, 7, 8, 10). */
const CARD_COUNT_BY_LEVEL = [5, 6, 7, 8, 10];
const MIN_CARD_COUNT = 2;
const MAX_CARD_COUNT = 10;
const DIRECTIONS: OrdreDirection[] = ["ascending", "descending"];
/** Plan: from level 4 there is no help sentence about the direction. */
const FIRST_LEVEL_WITHOUT_HINT = 4;
const MAX_SHUFFLE_ATTEMPTS = 20;

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function sortValues(values: number[], direction: OrdreDirection): number[] {
  return [...values].sort((first, second) => (direction === "ascending" ? first - second : second - first));
}

/** Level 1: the numbers 1 to 5. Other levels: distinct numbers between 1 and N (holes allowed). */
function drawNumbers(cardCount: number, effectiveLevel: number, numberValue: number, random: RandomSource): number[] {
  if (effectiveLevel === 1) return Array.from({ length: cardCount }, (_, index) => index + 1);
  const pool = Array.from({ length: Math.max(numberValue, cardCount) }, (_, index) => index + 1);
  return shuffle(pool, random).slice(0, cardCount);
}

function shuffleUntilDifferent(values: number[], solution: number[], random: RandomSource): number[] {
  let shuffled = shuffle(values, random);
  for (let attempt = 0; attempt < MAX_SHUFFLE_ATTEMPTS && shuffled.join(",") === solution.join(","); attempt++) {
    shuffled = shuffle(values, random);
  }
  return shuffled;
}

export function generateOrdreExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const effectiveLevel = context.effectiveLevel;
  const allCards = context.cardsMode === "toutes_jusqu_a_10";
  const cardCount = allCards
    ? Math.max(MIN_CARD_COUNT, Math.min(MAX_CARD_COUNT, context.numberValue))
    : CARD_COUNT_BY_LEVEL[Math.min(effectiveLevel, CARD_COUNT_BY_LEVEL.length) - 1];
  const direction: OrdreDirection = effectiveLevel === 1 ? "ascending" : DIRECTIONS[randomInteger(0, DIRECTIONS.length - 1, random)];
  const numbers = allCards
    ? Array.from({ length: cardCount }, (_, index) => index + 1)
    : drawNumbers(cardCount, effectiveLevel, context.numberValue, random);
  const solution = sortValues(numbers, direction);
  return {
    statement: {
      numbers: shuffleUntilDifferent(numbers, solution, random),
      direction,
      showHint: effectiveLevel < FIRST_LEVEL_WITHOUT_HINT,
    },
    rightAnswer: solution.join(","),
    explanation: readText(`ordre.explanation.${direction}`, { solution: solution.join(", ") }),
  };
}
