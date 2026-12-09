import type { GameDefinition } from "../../types/game";
import CompterGame from "./CompterGame.vue";
import { generateCompterExercise } from "./compterExerciseGenerator";

export const COMPTER_GAME_CODE = "nombres.compter";

export const compterGame: GameDefinition = {
  code: COMPTER_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateCompterExercise(context),
  component: CompterGame,
};
