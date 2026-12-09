import type { GameDefinition } from "../../types/game";
import SuitesGame from "./SuitesGame.vue";
import { generateSuitesExercise } from "./suitesExerciseGenerator";

export const SUITES_GAME_CODE = "nombres.suites";

export const suitesGame: GameDefinition = {
  code: SUITES_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateSuitesExercise(context),
  component: SuitesGame,
};
