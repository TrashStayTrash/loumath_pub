import type { GameDefinition } from "../../types/game";
import SoustractionsGame from "./SoustractionsGame.vue";
import { generateSoustractionsExercise } from "./soustractionsExerciseGenerator";

export const SOUSTRACTIONS_GAME_CODE = "nombres.soustractions";

export const soustractionsGame: GameDefinition = {
  code: SOUSTRACTIONS_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateSoustractionsExercise(context),
  component: SoustractionsGame,
};
