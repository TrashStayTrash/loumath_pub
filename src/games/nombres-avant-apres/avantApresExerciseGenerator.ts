import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

type RandomSource = () => number;

const MAXIMUM_CARD_COUNT = 8;
const MINIMUM_NUMBER_VALUE = 3;
const FIRST_LEVEL_WITH_NEIGHBOUR_TRAPS = 2;
const FIRST_LEVEL_WITH_TENS_CROSSING = 3;
const DIGIT_TRAP_LEVEL = 4;
const HUNDREDS_LEVEL = 5;
const TEN = 10;
const HUNDRED = 100;
const FAR_DISTANCE = 3;
const BOUNDARY_CHANCE = 0.5;
const NEIGHBOUR_OFFSETS = [-3, -2, 2, 3];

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

/** Centre of the exercise: a multiple of 10 (or 100 at level 5) in half of the cases from level 3. */
function drawCenter(effectiveLevel: number, numberValue: number, random: RandomSource): number {
  const boundary = effectiveLevel >= HUNDREDS_LEVEL && numberValue >= 2 * HUNDRED ? HUNDRED : TEN;
  const hasBoundary = effectiveLevel >= FIRST_LEVEL_WITH_TENS_CROSSING && numberValue > 2 * boundary;
  if (hasBoundary && random() < BOUNDARY_CHANCE) {
    return boundary * randomInteger(1, Math.floor((numberValue - 1) / boundary), random);
  }
  return randomInteger(2, numberValue - 1, random);
}

function reversedDigits(value: number): number {
  return Number([...String(value)].reverse().join(""));
}

/** Numbers that look like the right ones, by effective level (plan: far, near, tens, digits, hundreds). */
function trapCandidates(center: number, effectiveLevel: number): number[] {
  if (effectiveLevel < FIRST_LEVEL_WITH_NEIGHBOUR_TRAPS) return [];
  const traps = NEIGHBOUR_OFFSETS.map((offset) => center + offset);
  if (effectiveLevel >= FIRST_LEVEL_WITH_TENS_CROSSING) traps.push(center - TEN, center + TEN);
  if (effectiveLevel >= DIGIT_TRAP_LEVEL) traps.push(reversedDigits(center), Math.floor(center / TEN));
  if (effectiveLevel >= HUNDREDS_LEVEL) traps.push(center - HUNDRED, center + HUNDRED);
  return traps;
}

function buildCards(center: number, effectiveLevel: number, numberValue: number, random: RandomSource): number[] {
  const before = center - 1;
  const after = center + 1;
  const cardCount = Math.min(MAXIMUM_CARD_COUNT, numberValue - 1);
  const isUsable = (value: number) => value >= 1 && value <= numberValue && ![center, before, after].includes(value);
  const cards = [before, after];
  const traps = shuffle([...new Set(trapCandidates(center, effectiveLevel))].filter(isUsable), random);
  for (const trap of traps) {
    if (cards.length < cardCount) cards.push(trap);
  }
  const others = shuffle(
    Array.from({ length: numberValue }, (_, index) => index + 1).filter(
      (value) => isUsable(value) && !cards.includes(value) && Math.abs(value - center) >= FAR_DISTANCE,
    ),
    random,
  );
  const closeOthers = Array.from({ length: numberValue }, (_, index) => index + 1).filter(
    (value) => isUsable(value) && !cards.includes(value) && !others.includes(value),
  );
  for (const other of [...others, ...shuffle(closeOthers, random)]) {
    if (cards.length < cardCount) cards.push(other);
  }
  return shuffle(cards, random);
}

export function generateAvantApresExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, numberValue } = context;
  if (numberValue < MINIMUM_NUMBER_VALUE) {
    throw new Error(`Avant et après demande une valeur de N d’au moins ${MINIMUM_NUMBER_VALUE}.`);
  }
  const center = drawCenter(effectiveLevel, numberValue, random);
  const before = center - 1;
  const after = center + 1;
  return {
    statement: { center, cards: buildCards(center, effectiveLevel, numberValue, random) },
    rightAnswer: `${before},${after}`,
    explanation: readText("avantApres.explanation", { center, before, after }),
  };
}
