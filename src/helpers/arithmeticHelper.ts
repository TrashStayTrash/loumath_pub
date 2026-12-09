import type { RandomSource } from "./shuffle";
export type ArithmeticKind = "choice" | "typed" | "missing";
export type MissingPosition = "first" | "second";
export type ArithmeticOperator = "add" | "subtract" | "multiply" | "divide";

export interface Sum {
  firstTerm: number;
  secondTerm: number;
  total: number;
}

const ONES_BASE = 10;
const MAXIMUM_ATTEMPTS = 200;
const CHOICE_COUNT = 4;
const CLOSE_OFFSETS = [-2, -1, 1, 2];
const TENS_OFFSETS = [-10, 10];

export function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  if (maximum < minimum) {
    throw new Error(`Invalid range: ${minimum} to ${maximum}`);
  }
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

/** True when adding the two numbers carries from the ones digit. */
export function hasCarry(firstTerm: number, secondTerm: number): boolean {
  return (firstTerm % ONES_BASE) + (secondTerm % ONES_BASE) >= ONES_BASE;
}

/** True when subtracting the subtrahend from the minuend borrows from the tens. */
export function hasBorrow(minuend: number, subtrahend: number): boolean {
  return (minuend % ONES_BASE) < (subtrahend % ONES_BASE);
}

/**
 * Generates a sum whose total is between minimumTotal and maximumTotal, with both terms at least 1.
 * `carry` forces (true), forbids (false) or ignores (null) a carry. Bounded: falls back to a constructed
 * answer after a fixed number of attempts, and throws if the range cannot satisfy the constraint.
 */
export function generateSum(
  minimumTotal: number,
  maximumTotal: number,
  carry: boolean | null,
  random: RandomSource,
): Sum {

  for (let attempt = 0; attempt < MAXIMUM_ATTEMPTS; attempt++) {
    const total = randomInteger(Math.max(minimumTotal, 2), maximumTotal, random);
    const firstTerm = randomInteger(1, total - 1, random);
    const secondTerm = total - firstTerm;
    if (carry === null || hasCarry(firstTerm, secondTerm) === carry) {
      return { firstTerm, secondTerm, total };
    }
  }
  throw new Error(`No sum found between ${minimumTotal} and ${maximumTotal} with carry ${String(carry)}`);
}

/** Generates a subtraction as the reverse of a sum: minuend - subtrahend = difference, all at least 1. */
export function generateDifference(
  minimumMinuend: number,
  maximumMinuend: number,
  borrow: boolean | null,
  random: RandomSource,
): { minuend: number; subtrahend: number; difference: number } {

  for (let attempt = 0; attempt < MAXIMUM_ATTEMPTS; attempt++) {
    const minuend = randomInteger(Math.max(minimumMinuend, 2), maximumMinuend, random);
    const subtrahend = randomInteger(1, minuend - 1, random);
    if (borrow === null || hasBorrow(minuend, subtrahend) === borrow) {
      return { minuend, subtrahend, difference: minuend - subtrahend };
    }
  }
  throw new Error(`No difference found between ${minimumMinuend} and ${maximumMinuend} with borrow ${String(borrow)}`);
}

/** Right answer plus close numbers (and numbers a ten away when asked), sorted from smallest to largest. */
export function buildNumberChoices(answer: number, includeTens: boolean, random: RandomSource): number[] {
  const offsets = includeTens ? [...CLOSE_OFFSETS, ...TENS_OFFSETS] : CLOSE_OFFSETS;
  const candidates = [...new Set(offsets.map((offset) => answer + offset))].filter((value) => value >= 1);
  const wrongChoices: number[] = [];
  while (wrongChoices.length < CHOICE_COUNT - 1 && candidates.length > 0) {
    wrongChoices.push(candidates.splice(randomInteger(0, candidates.length - 1, random), 1)[0]);
  }
  return [answer, ...wrongChoices].sort((first, second) => first - second);
}

const TABLE_MINIMUM_FACTOR = 2;
const TABLE_MAXIMUM_FACTOR = 10;

/** A multiplication table fact: firstTerm x secondTerm = total, both factors from 2 to 10. */
export function generateProduct(random: RandomSource): Sum {
  const firstTerm = randomInteger(TABLE_MINIMUM_FACTOR, TABLE_MAXIMUM_FACTOR, random);
  const secondTerm = randomInteger(TABLE_MINIMUM_FACTOR, TABLE_MAXIMUM_FACTOR, random);
  return { firstTerm, secondTerm, total: firstTerm * secondTerm };
}

/** Largest result of a table fact, used as the maximum of the typed answer. */
export const TABLE_MAXIMUM_PRODUCT = TABLE_MAXIMUM_FACTOR * TABLE_MAXIMUM_FACTOR;
