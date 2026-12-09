import { readText } from "../../helpers/readText";
import type { GeneratedExercise } from "../../types/game";

/** A spelling mistake gets a tip naming both spellings; a sound mistake keeps the exercise explanation. */
export function explainSonMystereMistake(exercise: GeneratedExercise, givenAnswer: string): string | null {
  if (exercise.statement.kind !== "spelling" || givenAnswer === "") return null;
  return readText("sonMystere.mistakeSpelling", { word: String(exercise.statement.word), right: exercise.rightAnswer, given: givenAnswer });
}
