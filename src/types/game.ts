import type { Component } from "vue";
import type { HelpSettings } from "./settings";

export type GameLevel = 1 | 2 | 3 | 4 | 5;

/** When a game tells the student if the answer is right. */
export type CorrectionMode =
  | "each_gesture"
  | "at_choice"
  | "at_verify"
  | "at_next_question";

/** A statement is stored as JSON in the database: only serializable values. */
export type SerializableStatement = Record<
  string,
  string | number | boolean | null | (string | number | boolean | null)[]
>;

export interface GeneratorContext {
  level: GameLevel;
  /** N value of the level, given by the engine from the student settings. */
  numberValue: number;
  aids: HelpSettings;
}

/** What a game generator returns for one exercise. */
export interface GeneratedExercise {
  statement: SerializableStatement;
  rightAnswer: string;
  /** Short French explanation shown in the bilan under a mistake. */
  explanation: string;
}

/** Props the engine gives to a game component. */
export interface GameComponentProps {
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}

/** Event a game component emits at each gesture, choice or Vérifier click. */
export interface GameAnswerEvent {
  givenAnswer: string;
  isRight: boolean;
}

export interface GameDefinition {
  /** Same text id as jeu.code, for example nombres.compare. */
  code: string;
  supportedCorrectionModes: CorrectionMode[];
  generateExercise: (context: GeneratorContext) => GeneratedExercise;
  component: Component;
}
