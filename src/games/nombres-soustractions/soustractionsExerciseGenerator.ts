import type { RandomSource } from "../../helpers/shuffle";
import { buildNumberChoices, generateDifference, hasBorrow, type MissingPosition } from "../../helpers/arithmeticHelper";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

const LEVEL_TWO = 2;
const LEVEL_THREE = 3;
const LEVEL_FOUR = 4;
const LEVEL_ONE_MAXIMUM = 10;
const LEVEL_TWO_MAXIMUM = 20;
const LEVEL_THREE_MAXIMUM = 50;
const LEVEL_FOUR_MAXIMUM = 100;
const LEVEL_FIVE_BASE_MAXIMUM = 1000;
const MISSING_FIRST_CHANCE = 0.5;

interface DrawnDifference { minuend: number; subtrahend: number; difference: number; maximum: number }

function drawDifference(effectiveLevel: number, extraSteps: number, random: RandomSource): DrawnDifference {
  if (effectiveLevel < LEVEL_TWO) return { ...generateDifference(2, LEVEL_ONE_MAXIMUM, null, random), maximum: LEVEL_ONE_MAXIMUM };
  if (effectiveLevel < LEVEL_THREE) return { ...generateDifference(LEVEL_ONE_MAXIMUM + 1, LEVEL_TWO_MAXIMUM, false, random), maximum: LEVEL_TWO_MAXIMUM };
  if (effectiveLevel < LEVEL_FOUR) return { ...generateDifference(LEVEL_TWO_MAXIMUM + 1, LEVEL_THREE_MAXIMUM, true, random), maximum: LEVEL_THREE_MAXIMUM };
  if (effectiveLevel === LEVEL_FOUR) return { ...generateDifference(LEVEL_THREE_MAXIMUM + 1, LEVEL_FOUR_MAXIMUM, null, random), maximum: LEVEL_FOUR_MAXIMUM };
  const maximum = LEVEL_FIVE_BASE_MAXIMUM * (1 + extraSteps);
  return { ...generateDifference(LEVEL_FOUR_MAXIMUM + 1, maximum, null, random), maximum };
}

/** The statement keeps the shared field names: firstTerm is the minuend, secondTerm the subtrahend, total the difference. */
export function generateSoustractionsExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, extraSteps } = context;
  const { minuend, subtrahend, difference, maximum } = drawDifference(effectiveLevel, extraSteps, random);
  const base = { firstTerm: minuend, secondTerm: subtrahend, total: difference, maximum };
  if (effectiveLevel > LEVEL_FOUR) {
    const missingPosition: MissingPosition = random() < MISSING_FIRST_CHANCE ? "first" : "second";
    const isFirstMissing = missingPosition === "first";
    return {
      statement: { ...base, kind: "missing", missingPosition },
      rightAnswer: String(isFirstMissing ? minuend : subtrahend),
      explanation: isFirstMissing
        ? readText("soustractions.explanationMissingFirst", { difference, known: subtrahend, answer: minuend })
        : readText("soustractions.explanationMissingSecond", { minuend, difference, answer: subtrahend }),
    };
  }
  const explanationKey = hasBorrow(minuend, subtrahend) ? "soustractions.explanationBorrow" : "soustractions.explanationDifference";
  const explanation = readText(explanationKey, { first: minuend, second: subtrahend, total: difference });
  if (effectiveLevel === LEVEL_FOUR) {
    return { statement: { ...base, kind: "typed" }, rightAnswer: String(difference), explanation };
  }
  return {
    statement: { ...base, kind: "choice", choices: buildNumberChoices(difference, effectiveLevel >= LEVEL_THREE, random) },
    rightAnswer: String(difference),
    explanation,
  };
}
