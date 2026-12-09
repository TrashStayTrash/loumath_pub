import type { GeneratedExercise, GeneratorContext } from "../types/game";
import type { RandomSource } from "./shuffle";
import {
  buildNumberChoices, generateDifference, generateProduct, generateSum, TABLE_MAXIMUM_PRODUCT, type ArithmeticOperator,
} from "./arithmeticHelper";
import { operationsAvailable, pickOperation } from "./operationMix";
import { readText } from "./readText";
import { buildStory } from "./storyBuilder";

const LEVEL_THREE = 3;
const LEVEL_FOUR = 4;
const LEVEL_ONE_MAXIMUM = 10;
const LEVEL_TWO_MAXIMUM = 20;
const LEVEL_THREE_MAXIMUM = 50;
const LEVEL_FOUR_MAXIMUM = 100;
const GIVEN_ANSWER_SEPARATOR = ":";

interface Range { minimum: number; maximum: number }
interface Numbers { first: number; second: number; result: number }

/** Largest numbers by effective level; past level 5 the maximum grows with each extra step (no cap). */
function rangeFor(effectiveLevel: number, extraSteps: number): Range {
  if (effectiveLevel < 2) return { minimum: 2, maximum: LEVEL_ONE_MAXIMUM };
  if (effectiveLevel < LEVEL_THREE) return { minimum: LEVEL_ONE_MAXIMUM + 1, maximum: LEVEL_TWO_MAXIMUM };
  if (effectiveLevel < LEVEL_FOUR) return { minimum: LEVEL_TWO_MAXIMUM + 1, maximum: LEVEL_THREE_MAXIMUM };
  return { minimum: LEVEL_THREE_MAXIMUM + 1, maximum: LEVEL_FOUR_MAXIMUM * (1 + extraSteps) };
}

function drawNumbers(operation: ArithmeticOperator, range: Range, random: RandomSource): Numbers {
  if (operation === "add") {
    const sum = generateSum(range.minimum, range.maximum, null, random);
    return { first: sum.firstTerm, second: sum.secondTerm, result: sum.total };
  }
  if (operation === "multiply") {
    const product = generateProduct(random);
    return { first: product.firstTerm, second: product.secondTerm, result: product.total };
  }
  if (operation === "divide") {
    const product = generateProduct(random);
    return { first: product.total, second: product.firstTerm, result: product.secondTerm };
  }
  const difference = generateDifference(range.minimum, range.maximum, null, random);
  return { first: difference.minuend, second: difference.subtrahend, result: difference.difference };
}

/** The answer text shared by the game and the generator: "add:7" or "subtract:3". */
export function formatStoryAnswer(operation: ArithmeticOperator, result: number | string): string {
  return `${operation}${GIVEN_ANSWER_SEPARATOR}${result}`;
}

function parseOperation(value: string): ArithmeticOperator | null {
  return value === "add" || value === "subtract" || value === "multiply" || value === "divide" ? value : null;
}

const EXPLANATION_KEY_BY_OPERATION = {
  add: "story.explanationAdd",
  subtract: "story.explanationSubtract",
  multiply: "story.explanationMultiply",
  divide: "story.explanationDivide",
} as const;
const SIGN_MISTAKE_KEY_BY_OPERATION = {
  add: "story.signMistakeAdd",
  subtract: "story.signMistakeSubtract",
  multiply: "story.signMistakeMultiply",
  divide: "story.signMistakeDivide",
} as const;

/**
 * Generates a written problem of the game's own operation (add or subtract). The crowns of the game mix in the other
 * operation, then multiplications and divisions (see operationMix.ts); levels follow the crown rule through the context.
 */
export function generateStoryExercise(
  context: GeneratorContext,
  own: "add" | "subtract",
  random: RandomSource = Math.random,
): GeneratedExercise {
  const { effectiveLevel, extraSteps } = context;
  const operation = pickOperation(own, context.crownCount, random);
  const isTables = operation === "multiply" || operation === "divide";
  const range = isTables ? { minimum: 2, maximum: TABLE_MAXIMUM_PRODUCT } : rangeFor(effectiveLevel, extraSteps);
  const { first, second, result } = drawNumbers(operation, range, random);
  const signShown = effectiveLevel < LEVEL_THREE;
  return {
    statement: {
      operation, signOptions: operationsAvailable(own, context.crownCount), firstTerm: first, secondTerm: second, result,
      story: buildStory(operation, first, second, random),
      signShown,
      autoRead: effectiveLevel < 2,
      maximum: range.maximum,
      choices: buildNumberChoices(result, effectiveLevel >= LEVEL_THREE, random),
    },
    rightAnswer: formatStoryAnswer(operation, result),
    explanation: readText(EXPLANATION_KEY_BY_OPERATION[operation], { first, second, result }),
  };
}

/** Tip after a wrong sign (answer "subtract:" for example). Null for a wrong number: the explanation is used. */
export function explainStoryMistake(exercise: GeneratedExercise, givenAnswer: string): string | null {
  const [givenSign] = givenAnswer.split(GIVEN_ANSWER_SEPARATOR);
  const { operation, firstTerm, secondTerm, result } = exercise.statement;
  const rightOperation = parseOperation(String(operation));
  if (rightOperation === null || parseOperation(givenSign) === null || givenSign === rightOperation) return null;
  return readText(SIGN_MISTAKE_KEY_BY_OPERATION[rightOperation], { first: Number(firstTerm), second: Number(secondTerm), result: Number(result) });
}
