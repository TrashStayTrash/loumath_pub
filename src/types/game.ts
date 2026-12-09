import type { Component } from "vue";
import type { CardsMode, HelpSettings, LettersCase, LettersUsed } from "./settings";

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
  /** Real level shown to the student. */
  level: GameLevel;
  /** Crowns of this game for the student. */
  crownCount: number;
  /** min(5, level + crownCount): generators use it for traits. See helpers/crownDifficulty.ts. */
  effectiveLevel: GameLevel;
  /** max(0, level + crownCount - 5): steps past the hardest plan level, no cap. */
  extraSteps: number;
  /** N value: settings value of the effective level, times (1 + extraSteps) past level 5. */
  numberValue: number;
  /** Aids after the crown rule (dots only at effective level 1). */
  aids: HelpSettings;
  /** Study years chosen for the word lists (setting word_list_years). */
  wordListYears: number[];
  /** Words to sort at each level 1 to 5 (setting words_per_level, index 0 to 4). */
  wordsPerLevel: number[];
  /** English theme codes chosen for the student (setting anglais.themes). */
  englishThemes: string[];
  /** Memory cards shown (setting cards_mode). */
  cardsMode: CardsMode;
  /** Letters used by the letter games (setting letters_used). */
  lettersUsed: LettersUsed;
  /** Letter case of the letter games (setting letters_case). */
  lettersCase: LettersCase;
  /** Words of the primary custom dictation list of the student's year (empty when none). */
  primaryListWords: string[];
  /** Words of each other custom dictation list of the same year. */
  otherListsWords: string[][];
  /** itemKey of the exercises already accepted in this run of the level, in order (see helpers/pickUnusedItem.ts). */
  usedItemKeys: string[];
}

/** What a game generator returns for one exercise. */
export interface GeneratedExercise {
  statement: SerializableStatement;
  rightAnswer: string;
  /** Short French explanation shown in the bilan under a mistake. */
  explanation: string;
  /** Key of the item (word, sentence, letter) behind the exercise; set by games that avoid repeats in a run. */
  itemKey?: string;
}

/** Props the engine gives to a game component. */
export interface GameComponentProps {
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
  /** True when the hint after errors is unlocked for this exercise. */
  isHintUnlocked?: boolean;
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
  /** Optional tip that depends on the wrong answer. Returns null to fall back to exercise.explanation. */
  explainMistake?: (exercise: GeneratedExercise, givenAnswer: string) => string | null;
  component: Component;
}
