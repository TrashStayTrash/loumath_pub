import type { GameDefinition } from "../../types/game";
import AvantApresGame from "./AvantApresGame.vue";
import { generateAvantApresExercise } from "./avantApresExerciseGenerator";

export const AVANT_APRES_GAME_CODE = "nombres.avant_et_apres";

export const avantApresGame: GameDefinition = {
  code: AVANT_APRES_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateAvantApresExercise(context),
  component: AvantApresGame,
};
