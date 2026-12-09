import { readText } from "../../helpers/readText";
import type { GeneratedExercise } from "../../types/game";

/** Tip that depends on the wrong answer: too far left or too far right. */
export function explainDroiteNumeriqueMistake(exercise: GeneratedExercise, givenAnswer: string): string | null {
  const target = Number(exercise.rightAnswer);
  const given = Number(givenAnswer);
  if (!Number.isFinite(given) || given === target) return null;
  const key = given < target ? "droiteNumerique.mistakeTooLow" : "droiteNumerique.mistakeTooHigh";
  return readText(key, { target, given });
}
