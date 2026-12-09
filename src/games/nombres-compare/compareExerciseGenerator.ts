import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import type { RandomSource } from "../../helpers/shuffle";

export type CompareSign = ">" | "<" | "=";

const SHARE_EQUAL_LEVEL_1_TO_2 = 0.15;
const SHARE_EQUAL_LEVEL_3 = 0.3;
const SHARE_NEIGHBOURS_LEVEL_3 = 0.35;
const SHARE_EQUAL_LEVEL_4_TO_5 = 0.1;
const SHARE_REVERSED_DIGITS_LEVEL_4 = 0.5;
const SHARE_CLOSE_LEVEL_5 = 0.3;
const CLOSE_DISTANCE_LEVEL_5 = 10;
const MINIMUM_NUMBER = 1;
const MAX_REVERSED_ATTEMPTS = 10;
const DIGIT_BASE = 10;
const HUNDRED = 100;

export function signBetween(left: number, right: number): CompareSign {
  if (left === right) return "=";
  return left > right ? ">" : "<";
}

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function randomNeighbour(value: number, limit: number, random: RandomSource): number {
  const neighbour = value + (random() < 0.5 ? -1 : 1);
  return neighbour < MINIMUM_NUMBER || neighbour > limit ? value + (neighbour < value ? 1 : -1) : neighbour;
}

/** Two numbers with the same two digits swapped, such as 68 and 86; null when none fits under the limit. */
function reversedDigitsPair(limit: number, random: RandomSource): [number, number] | null {
  for (let attempt = 0; attempt < MAX_REVERSED_ATTEMPTS; attempt++) {
    const tens = randomInteger(1, DIGIT_BASE - 1, random);
    const units = randomInteger(1, DIGIT_BASE - 1, random);
    const left = tens * DIGIT_BASE + units;
    const right = units * DIGIT_BASE + tens;
    if (tens !== units && left <= limit && right <= limit) return [left, right];
  }
  return null;
}

function drawPair(context: GeneratorContext, random: RandomSource): [number, number] {
  const limit = Math.max(context.numberValue, MINIMUM_NUMBER + 1);
  const first = randomInteger(MINIMUM_NUMBER, limit, random);
  const roll = random();
  if (context.effectiveLevel <= 2) {
    return roll < SHARE_EQUAL_LEVEL_1_TO_2 ? [first, first] : [first, randomInteger(MINIMUM_NUMBER, limit, random)];
  }
  if (context.effectiveLevel === 3) {
    if (roll < SHARE_EQUAL_LEVEL_3) return [first, first];
    if (roll < SHARE_EQUAL_LEVEL_3 + SHARE_NEIGHBOURS_LEVEL_3) return [first, randomNeighbour(first, limit, random)];
    return [first, randomInteger(MINIMUM_NUMBER, limit, random)];
  }
  if (roll < SHARE_EQUAL_LEVEL_4_TO_5) return [first, first];
  if (context.effectiveLevel === 4 && random() < SHARE_REVERSED_DIGITS_LEVEL_4) {
    const reversed = reversedDigitsPair(limit, random);
    if (reversed !== null) return reversed;
  }
  if (context.effectiveLevel === 5 && random() < SHARE_CLOSE_LEVEL_5) {
    const close = Math.min(limit, Math.max(MINIMUM_NUMBER, first + randomInteger(-CLOSE_DISTANCE_LEVEL_5, CLOSE_DISTANCE_LEVEL_5, random)));
    return [first, close];
  }
  return [first, randomInteger(MINIMUM_NUMBER, limit, random)];
}

function digitAt(value: number, place: number): number {
  return Math.floor(value / place) % DIGIT_BASE;
}

function explanationHint(left: number, right: number): string {
  const biggest = Math.max(left, right);
  if (biggest >= HUNDRED && digitAt(left, HUNDRED) !== digitAt(right, HUNDRED)) return readText("compare.explanation.hundreds");
  if (biggest >= DIGIT_BASE && digitAt(left, DIGIT_BASE) !== digitAt(right, DIGIT_BASE)) return readText("compare.explanation.tens");
  if (biggest >= DIGIT_BASE) return readText("compare.explanation.units");
  return "";
}

export function explainComparison(left: number, right: number): string {
  const sign = signBetween(left, right);
  const key = sign === ">" ? "compare.explanation.greater" : sign === "<" ? "compare.explanation.less" : "compare.explanation.equal";
  const sentence = readText(key, { left, right });
  return sign === "=" ? sentence : `${sentence} ${explanationHint(left, right)}`.trim();
}

export function generateCompareExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const [left, right] = drawPair(context, random);
  return {
    statement: { left, right },
    rightAnswer: signBetween(left, right),
    explanation: explainComparison(left, right),
  };
}
