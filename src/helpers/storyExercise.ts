import type { GeneratedExercise, GeneratorContext } from "../types/game";
import type { RandomSource } from "./shuffle";
import {
  buildNumberChoices, generateDifference, generateSum, type ArithmeticOperator,
} from "./arithmeticHelper";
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
  const difference = generateDifference(range.minimum, range.maximum, null, random);
  return { first: difference.minuend, second: difference.subtrahend, result: difference.difference };
}

/** The answer text shared by the game and the generator: "add:7" or "subtract:3". */
export function formatStoryAnswer(operation: ArithmeticOperator, result: number | string): string {
  return `${operation}${GIVEN_ANSWER_SEPARATOR}${result}`;
}

function parseOperation(value: string): ArithmeticOperator | null {
  return value === "add" || value === "subtract" ? value : null;
}

/** Generates a written problem of the given operation; levels follow the crown rule through the context. */
export function generateStoryExercise(
  context: GeneratorContext,
  operation: ArithmeticOperator,
  random: RandomSource = Math.random,
): GeneratedExercise {
  const { effectiveLevel, extraSteps } = context;
  const range = rangeFor(effectiveLevel, extraSteps);
  const { first, second, result } = drawNumbers(operation, range, random);
  const signShown = effectiveLevel < LEVEL_THREE;
  return {
    statement: {
      operation, firstTerm: first, secondTerm: second, result,
      story: buildStory(operation, first, second, random),
      signShown,
      autoRead: effectiveLevel < 2,
      maximum: range.maximum,
      choices: buildNumberChoices(result, effectiveLevel >= LEVEL_THREE, random),
    },
    rightAnswer: formatStoryAnswer(operation, result),
    explanation: readText(operation === "add" ? "story.explanationAdd" : "story.explanationSubtract", { first, second, result }),
  };
}

/** Tip after a wrong sign (answer "subtract:" for example). Null for a wrong number: the explanation is used. */
export function explainStoryMistake(exercise: GeneratedExercise, givenAnswer: string): string | null {
  const [givenSign] = givenAnswer.split(GIVEN_ANSWER_SEPARATOR);
  const { operation, firstTerm, secondTerm, result } = exercise.statement;
  const rightOperation = parseOperation(String(operation));
  if (rightOperation === null || parseOperation(givenSign) === null || givenSign === rightOperation) return null;
  const key = rightOperation === "add" ? "story.signMistakeAdd" : "story.signMistakeSubtract";
  return readText(key, { first: Number(firstTerm), second: Number(secondTerm), result: Number(result) });
}
