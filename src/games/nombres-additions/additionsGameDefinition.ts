import type { GameDefinition } from "../../types/game";
import AdditionsGame from "./AdditionsGame.vue";
import { generateAdditionsExercise } from "./additionsExerciseGenerator";

export const ADDITIONS_GAME_CODE = "nombres.additions";

export const additionsGame: GameDefinition = {
  code: ADDITIONS_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateAdditionsExercise(context),
  component: AdditionsGame,
};
