import type { GameDefinition } from "../../types/game";
import LettresAvantApresGame from "./LettresAvantApresGame.vue";
import { generateAvantApresLettresExercise } from "./avantApresLettresGenerator";

export const LETTRES_AVANT_APRES_GAME_CODE = "lettres.avant_et_apres";

export const lettresAvantApresGame: GameDefinition = {
  code: LETTRES_AVANT_APRES_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateAvantApresLettresExercise(context),
  component: LettresAvantApresGame,
};
