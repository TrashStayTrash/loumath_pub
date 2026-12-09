import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { writeNumberInLetters } from "./numberWords";
import type { RandomSource } from "../../helpers/shuffle";

interface NumberRange { minimum: number; maximum: number }

const PLACE_VALUE_TEN = 10;
const PLACE_VALUE_HUNDRED = 100;
const MAXIMUM_NUMBER = 999;
const HUNDREDS_MAXIMUM_AT_LEVEL_FIVE = 399;
const LEVEL_WITH_WORDS = 4;
const LEVEL_WITH_HUNDREDS = 5;
/** Plan ranges per effective level: 11-20, 21-50, 51-99, 21-99 in words, 101-399. */
const RANGES: Record<number, NumberRange> = {
  1: { minimum: 11, maximum: 20 },
  2: { minimum: 21, maximum: 50 },
  3: { minimum: 51, maximum: 99 },
  4: { minimum: 21, maximum: 99 },
  5: { minimum: 101, maximum: HUNDREDS_MAXIMUM_AT_LEVEL_FIVE },
};

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function explain(target: number): string {
  const hundreds = Math.floor(target / PLACE_VALUE_HUNDRED);
  const tens = Math.floor((target % PLACE_VALUE_HUNDRED) / PLACE_VALUE_TEN);
  const units = target % PLACE_VALUE_TEN;
  return readText(hundreds > 0 ? "dizainesUnites.explanationHundreds" : "dizainesUnites.explanation", {
    number: target, hundreds, tens, units,
  });
}

export function generateDizainesUnitesExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, extraSteps, numberValue } = context;
  const range = RANGES[effectiveLevel];
  if (range === undefined) throw new Error(`Dizaines et unités n’a pas de plan pour le niveau ${effectiveLevel}.`);
  // Level 5: the plates grow by hundreds per extra step, capped by N and by 9 plates (the display stops at 999).
  const maximum = effectiveLevel === LEVEL_WITH_HUNDREDS
    ? Math.max(range.minimum, Math.min(MAXIMUM_NUMBER, numberValue, range.maximum + extraSteps * PLACE_VALUE_HUNDRED))
    : range.maximum;
  const target = randomInteger(range.minimum, maximum, random);
  const isWords = effectiveLevel === LEVEL_WITH_WORDS;
  return {
    statement: {
      target,
      words: isWords ? writeNumberInLetters(target) : null,
      isTotalHidden: isWords,
      hasHundreds: effectiveLevel === LEVEL_WITH_HUNDREDS,
    },
    rightAnswer: String(target),
    explanation: explain(target),
  };
}
