import type { GameDefinition } from "../../types/game";
import CompareGame from "./CompareGame.vue";
import { generateCompareExercise } from "./compareExerciseGenerator";

export const COMPARE_GAME_CODE = "nombres.compare";

export const compareGame: GameDefinition = {
  code: COMPARE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateCompareExercise(context),
  component: CompareGame,
};
