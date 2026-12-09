import type { GameDefinition, GeneratedExercise } from "../types/game";

/** The tip after a mistake: the game's own hook when it has one, otherwise the exercise explanation. One place decides. */
export function mistakeTip(game: GameDefinition | null, exercise: GeneratedExercise | null, givenAnswer: string): string {
  if (exercise === null) return "";
  return game?.explainMistake?.(exercise, givenAnswer) ?? exercise.explanation;
}
