import type { RandomSource } from "../shuffle";
import { pickOperation } from "../operationMix";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { generateAdditionsExercise } from "./additionsExerciseGenerator";
import { generateSoustractionsExercise } from "./soustractionsExerciseGenerator";
import { generateTablesExercise } from "./tablesExerciseGenerator";

/**
 * One exercise of the additions or subtractions game. The crowns of the game decide how often the other operation,
 * and later multiplications and divisions, take the place of the game's own operation (see helpers/operationMix.ts).
 */
export function generateMixedArithmeticExercise(
  own: "add" | "subtract",
  context: GeneratorContext,
  random: RandomSource = Math.random,
): GeneratedExercise {
  const operator = pickOperation(own, context.crownCount, random);
  if (operator === "add") return generateAdditionsExercise(context, random);
  if (operator === "subtract") return generateSoustractionsExercise(context, random);
  return generateTablesExercise(operator, context, random);
}
