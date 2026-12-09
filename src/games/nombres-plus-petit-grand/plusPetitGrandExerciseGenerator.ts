import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

export type PlusPetitGrandPile = "smaller" | "larger" | "equal";

export const CARD_COUNT = 8;
export const ANSWER_SEPARATOR = ",";
/** Plan level 1: reference 5 in the middle, cards from 1 to 10. */
const LEVEL_1_REFERENCE = 5;
const LEVEL_1_MAXIMUM = 10;
/** Plan level 3: numbers close to the middle (within this distance). */
const CLOSE_DISTANCE = 10;
const FIRST_LEVEL_CLOSE = 3;
/** Plan level 5: a third pile "equal" is used. */
const FIRST_LEVEL_WITH_EQUAL_PILE = 5;
const EQUAL_CARD_COUNT = 2;
const CARDS_PER_SIDE_MINIMUM = 2;
const MINIMUM_NUMBER = 1;

type RandomSource = () => number;

export function pileFor(card: number, reference: number): PlusPetitGrandPile {
  if (card === reference) return "equal";
  return card < reference ? "smaller" : "larger";
}

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function shuffle(values: number[], random: RandomSource): number[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomInteger(0, index, random);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function range(first: number, last: number): number[] {
  return first > last ? [] : Array.from({ length: last - first + 1 }, (_, index) => first + index);
}

function drawReference(effectiveLevel: number, numberValue: number, random: RandomSource): number {
  if (effectiveLevel === 1) return LEVEL_1_REFERENCE;
  if (effectiveLevel === FIRST_LEVEL_CLOSE) return Math.ceil(numberValue / 2);
  return randomInteger(Math.ceil(numberValue / 4), Math.floor((numberValue * 3) / 4), random);
}

/** Candidate values below and above the reference, never the reference itself. */
function candidatePools(effectiveLevel: number, numberValue: number, reference: number): [number[], number[]] {
  const maximum = effectiveLevel === 1 ? LEVEL_1_MAXIMUM : numberValue;
  const distance = effectiveLevel === FIRST_LEVEL_CLOSE ? CLOSE_DISTANCE : maximum;
  return [
    range(Math.max(MINIMUM_NUMBER, reference - distance), reference - 1),
    range(reference + 1, Math.min(maximum, reference + distance)),
  ];
}

/** Cards with at least two on each side, so both piles are always used. */
function drawCards(lower: number[], upper: number[], equalCount: number, reference: number, random: RandomSource): number[] {
  const shuffledLower = shuffle(lower, random);
  const shuffledUpper = shuffle(upper, random);
  const cards = [
    ...shuffledLower.slice(0, CARDS_PER_SIDE_MINIMUM),
    ...shuffledUpper.slice(0, CARDS_PER_SIDE_MINIMUM),
    ...Array.from({ length: equalCount }, () => reference),
  ];
  const rest = shuffle([...shuffledLower.slice(CARDS_PER_SIDE_MINIMUM), ...shuffledUpper.slice(CARDS_PER_SIDE_MINIMUM)], random);
  return shuffle([...cards, ...rest.slice(0, CARD_COUNT - cards.length)], random);
}

function listNumbers(numbers: number[]): string {
  if (numbers.length === 0) return readText("plusPetitGrand.explanationNone");
  return [...numbers].sort((first, second) => first - second).join(", ");
}

function explain(cards: number[], reference: number, hasEqualPile: boolean): string {
  const withPile = (pile: PlusPetitGrandPile) => listNumbers(cards.filter((card) => pileFor(card, reference) === pile));
  const params = { reference, smaller: withPile("smaller"), larger: withPile("larger"), equal: withPile("equal") };
  return readText(hasEqualPile ? "plusPetitGrand.explanationEqual" : "plusPetitGrand.explanation", params);
}

export function generatePlusPetitGrandExercise(
  context: GeneratorContext,
  random: RandomSource = Math.random,
): GeneratedExercise {
  const { effectiveLevel, numberValue } = context;
  const hasEqualPile = effectiveLevel >= FIRST_LEVEL_WITH_EQUAL_PILE;
  const reference = drawReference(effectiveLevel, numberValue, random);
  const [lower, upper] = candidatePools(effectiveLevel, numberValue, reference);
  const cards = drawCards(lower, upper, hasEqualPile ? EQUAL_CARD_COUNT : 0, reference, random);
  return {
    statement: { reference, cards, hasEqualPile },
    rightAnswer: cards.map((card) => pileFor(card, reference)).join(ANSWER_SEPARATOR),
    explanation: explain(cards, reference, hasEqualPile),
  };
}
