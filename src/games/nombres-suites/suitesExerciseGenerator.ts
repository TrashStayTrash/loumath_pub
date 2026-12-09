import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { SUITES_LEVEL_PLANS, type SequenceDirection } from "./suitesPlan";

type RandomSource = () => number;

const EXTRA_CARD_COUNT = 2;
const MINIMUM_STEP_FOR_ALIGNED_START = 5;

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function pick<Value>(values: Value[], random: RandomSource): Value {
  return values[randomInteger(0, values.length - 1, random)];
}

function shuffle<Value>(values: Value[], random: RandomSource): Value[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomInteger(0, index, random);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** Ascending numbers from a start that fits under N; big jumps start on a multiple of the jump. */
function buildAscending(step: number, length: number, numberValue: number, random: RandomSource): number[] {
  const span = step * (length - 1);
  const unit = step >= MINIMUM_STEP_FOR_ALIGNED_START ? step : 1;
  const start = randomInteger(0, Math.floor((numberValue - span) / unit), random) * unit;
  return Array.from({ length }, (_, index) => start + index * step);
}

/** Wrong numbers that look right: next to a gap, a jump away, or just past the ends. */
function distractorCandidates(sequence: number[], gapPositions: number[], step: number): number[] {
  const nearGaps = gapPositions.flatMap((position) => [1, -1, step, -step].map((offset) => sequence[position] + offset));
  const pastEnds = [sequence[0] - step, sequence[sequence.length - 1] + step, sequence[0] + 2 * step];
  const candidates = [...nearGaps, ...pastEnds].filter((value) => value >= 0 && !sequence.includes(value));
  return [...new Set(candidates)];
}

export function generateSuitesExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const plan = SUITES_LEVEL_PLANS[context.effectiveLevel];
  const scale = 1 + context.extraSteps;
  const fittingSteps = plan.steps.map((step) => step * scale).filter((step) => step * (plan.length - 1) <= context.numberValue);
  if (fittingSteps.length === 0) {
    throw new Error(`Les suites ne tiennent pas dans la valeur de N (${context.numberValue}) au niveau ${context.effectiveLevel}.`);
  }
  const step = pick(fittingSteps, random);
  const direction: SequenceDirection = pick(plan.directions, random);
  const ascending = buildAscending(step, plan.length, context.numberValue, random);
  const sequence = direction === "forward" ? ascending : [...ascending].reverse();
  const gapPositions = shuffle(sequence.map((_, index) => index), random).slice(0, plan.gapCount).sort((first, second) => first - second);
  const answers = gapPositions.map((position) => sequence[position]);
  const distractors = shuffle(distractorCandidates(sequence, gapPositions, step), random).slice(0, EXTRA_CARD_COUNT);
  if (distractors.length < EXTRA_CARD_COUNT) throw new Error("Les suites n’ont pas assez de faux nombres à proposer.");
  const explanationKey = direction === "forward" ? "suites.explanationForward" : "suites.explanationBackward";
  return {
    statement: {
      sequence,
      gapPositions,
      cards: shuffle([...answers, ...distractors], random),
      step,
      isBackward: direction === "backward",
      showHint: context.effectiveLevel === 1,
    },
    rightAnswer: answers.join(","),
    explanation: readText(explanationKey, { step, sequence: sequence.join(", ") }),
  };
}
