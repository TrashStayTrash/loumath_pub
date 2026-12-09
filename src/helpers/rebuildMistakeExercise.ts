import { findGame } from "../games/gameRegistry";
import type { GameLevel, SerializableStatement } from "../types/game";
import type { FailedExercise, MistakeExercise } from "../types/mistakes";

const FIRST_LEVEL = 1;
const LAST_LEVEL = 5;

/** Rebuilds an exercise from a reponse row. Null when the game is unknown or the statement is not a JSON object. */
export function rebuildMistakeExercise(failed: FailedExercise): MistakeExercise | null {
  const game = findGame(failed.gameCode);
  if (game === null || failed.niveau < FIRST_LEVEL || failed.niveau > LAST_LEVEL) return null;
  let statement: unknown;
  try {
    statement = JSON.parse(failed.enonce);
  } catch {
    return null;
  }
  if (typeof statement !== "object" || statement === null || Array.isArray(statement)) return null;
  return {
    game,
    level: failed.niveau as GameLevel,
    exercise: {
      statement: statement as SerializableStatement,
      rightAnswer: failed.bonneReponse,
      explanation: failed.explication ?? "",
    },
  };
}
