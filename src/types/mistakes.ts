import type { GameDefinition, GameLevel, GeneratedExercise } from "./game";

/** One item of list_failed_exercises (camelCase, like the Rust object). */
export interface FailedExercise {
  gameCode: string;
  /** Serialized JSON statement. */
  enonce: string;
  bonneReponse: string;
  explication: string | null;
  niveau: number;
}

/** A failed exercise rebuilt for replay with its game. */
export interface MistakeExercise {
  game: GameDefinition;
  level: GameLevel;
  exercise: GeneratedExercise;
}
