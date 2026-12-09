import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import type { RandomSource } from "../../helpers/shuffle";

export type Parity = "even" | "odd";

const CARD_COUNT = 8;
const MINIMUM_NUMBER_VALUE = CARD_COUNT - 1;
const FIRST_LEVEL_WITHOUT_SMALL_NUMBERS = 3;
const SMALL_NUMBER_LIMIT = 10;
const MAXIMUM_DRAW_ATTEMPTS = 1000;

export function parityOf(value: number): Parity {
  return value % 2 === 0 ? "even" : "odd";
}

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

/** Level 3 and up draw mostly numbers with several digits, so the last digit must be read. */
function drawCard(effectiveLevel: number, numberValue: number, random: RandomSource): number {
  const hasSmallNumbers = effectiveLevel < FIRST_LEVEL_WITHOUT_SMALL_NUMBERS || numberValue <= SMALL_NUMBER_LIMIT;
  return randomInteger(hasSmallNumbers ? 0 : SMALL_NUMBER_LIMIT, numberValue, random);
}

function drawCards(effectiveLevel: number, numberValue: number, random: RandomSource): number[] {
  const cards: number[] = [];
  for (let attempt = 0; attempt < MAXIMUM_DRAW_ATTEMPTS && cards.length < CARD_COUNT; attempt++) {
    const card = drawCard(effectiveLevel, numberValue, random);
    if (!cards.includes(card)) cards.push(card);
  }
  if (cards.length < CARD_COUNT) throw new Error("Pair ou impair n’a pas pu tirer assez de cartes différentes.");
  return cards;
}

export function listNumbers(values: number[]): string {
  return values.length === 0 ? readText("pairImpair.none") : [...values].sort((first, second) => first - second).join(", ");
}

export function generatePairImpairExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, numberValue } = context;
  if (numberValue < MINIMUM_NUMBER_VALUE) {
    throw new Error(`Pair ou impair demande une valeur de N d’au moins ${MINIMUM_NUMBER_VALUE}.`);
  }
  let cards = drawCards(effectiveLevel, numberValue, random);
  // Both baskets must be used, otherwise the exercise gives the answer away.
  for (let attempt = 0; attempt < MAXIMUM_DRAW_ATTEMPTS && new Set(cards.map(parityOf)).size < 2; attempt++) {
    cards = drawCards(effectiveLevel, numberValue, random);
  }
  return {
    statement: { cards },
    rightAnswer: cards.map(parityOf).join(","),
    explanation: readText("pairImpair.explanation", {
      evens: listNumbers(cards.filter((card) => parityOf(card) === "even")),
      odds: listNumbers(cards.filter((card) => parityOf(card) === "odd")),
    }),
  };
}
