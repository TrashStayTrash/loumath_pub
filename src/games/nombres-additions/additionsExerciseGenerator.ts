import type { RandomSource } from "../../helpers/shuffle";
import { buildNumberChoices, generateSum, hasCarry, type MissingPosition, type Sum } from "../../helpers/arithmeticHelper";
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

interface DrawnSum { sum: Sum; maximum: number }

function drawSum(effectiveLevel: number, extraSteps: number, random: RandomSource): DrawnSum {
  if (effectiveLevel < LEVEL_TWO) return { sum: generateSum(2, LEVEL_ONE_MAXIMUM, null, random), maximum: LEVEL_ONE_MAXIMUM };
  if (effectiveLevel < LEVEL_THREE) return { sum: generateSum(LEVEL_ONE_MAXIMUM + 1, LEVEL_TWO_MAXIMUM, false, random), maximum: LEVEL_TWO_MAXIMUM };
  if (effectiveLevel < LEVEL_FOUR) return { sum: generateSum(LEVEL_TWO_MAXIMUM + 1, LEVEL_THREE_MAXIMUM, true, random), maximum: LEVEL_THREE_MAXIMUM };
  if (effectiveLevel === LEVEL_FOUR) return { sum: generateSum(LEVEL_THREE_MAXIMUM + 1, LEVEL_FOUR_MAXIMUM, null, random), maximum: LEVEL_FOUR_MAXIMUM };
  const maximum = LEVEL_FIVE_BASE_MAXIMUM * (1 + extraSteps);
  return { sum: generateSum(LEVEL_FOUR_MAXIMUM + 1, maximum, null, random), maximum };
}

export function generateAdditionsExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, extraSteps } = context;
  const { sum, maximum } = drawSum(effectiveLevel, extraSteps, random);
  const { firstTerm, secondTerm, total } = sum;
  const base = { firstTerm, secondTerm, total, maximum };
  if (effectiveLevel > LEVEL_FOUR) {
    const missingPosition: MissingPosition = random() < MISSING_FIRST_CHANCE ? "first" : "second";
    const answer = missingPosition === "first" ? firstTerm : secondTerm;
    const known = missingPosition === "first" ? secondTerm : firstTerm;
    return {
      statement: { ...base, kind: "missing", missingPosition },
      rightAnswer: String(answer),
      explanation: readText("additions.explanationMissing", { total, known, answer }),
    };
  }
  const explanationKey = hasCarry(firstTerm, secondTerm) && total > LEVEL_ONE_MAXIMUM ? "additions.explanationCarry" : "additions.explanationSum";
  const explanation = readText(explanationKey, { first: firstTerm, second: secondTerm, total });
  if (effectiveLevel === LEVEL_FOUR) {
    return { statement: { ...base, kind: "typed" }, rightAnswer: String(total), explanation };
  }
  return {
    statement: { ...base, kind: "choice", choices: buildNumberChoices(total, effectiveLevel >= LEVEL_THREE, random) },
    rightAnswer: String(total),
    explanation,
  };
}
