import type { RandomSource } from "../shuffle";
import { buildNumberChoices, generateProduct, TABLE_MAXIMUM_PRODUCT, type MissingPosition } from "../arithmeticHelper";
import { readText } from "../readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

const LEVEL_THREE = 3;
const LEVEL_FOUR = 4;
const MISSING_FIRST_CHANCE = 0.5;

/**
 * A multiplication or division of the tables up to 10 x 10, exact (no remainder).
 * The statement keeps the shared field names: for a division firstTerm is the dividend, secondTerm the divisor
 * and total the quotient. The kind follows the effective level like additions: choice, typed, then missing number.
 */
export function generateTablesExercise(
  operator: "multiply" | "divide",
  context: GeneratorContext,
  random: RandomSource = Math.random,
): GeneratedExercise {
  const { effectiveLevel } = context;
  const { firstTerm: factor, secondTerm: otherFactor, total: product } = generateProduct(random);
  const isMultiply = operator === "multiply";
  const firstTerm = isMultiply ? factor : product;
  const secondTerm = isMultiply ? otherFactor : factor;
  const total = isMultiply ? product : otherFactor;
  const base = { operator, firstTerm, secondTerm, total, maximum: TABLE_MAXIMUM_PRODUCT };
  const prefix = isMultiply ? "multiplications" : "divisions";
  if (effectiveLevel > LEVEL_FOUR) {
    const missingPosition: MissingPosition = random() < MISSING_FIRST_CHANCE ? "first" : "second";
    const answer = missingPosition === "first" ? firstTerm : secondTerm;
    const known = missingPosition === "first" ? secondTerm : firstTerm;
    const explanationKey = `${prefix}.explanationMissing${missingPosition === "first" ? "First" : "Second"}` as const;
    return {
      statement: { ...base, kind: "missing", missingPosition },
      rightAnswer: String(answer),
      explanation: readText(explanationKey, { first: firstTerm, second: secondTerm, total, known, answer }),
    };
  }
  const explanation = readText(`${prefix}.explanation`, { first: firstTerm, second: secondTerm, total });
  if (effectiveLevel === LEVEL_FOUR) {
    return { statement: { ...base, kind: "typed" }, rightAnswer: String(total), explanation };
  }
  return {
    statement: { ...base, kind: "choice", choices: buildNumberChoices(total, effectiveLevel >= LEVEL_THREE, random) },
    rightAnswer: String(total),
    explanation,
  };
}
