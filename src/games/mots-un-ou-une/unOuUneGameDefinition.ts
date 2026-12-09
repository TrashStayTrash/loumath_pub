import type { GameDefinition } from "../../types/game";
import MotsUnOuUneGame from "./MotsUnOuUneGame.vue";
import { generateUnOuUneExercise } from "./unOuUneGenerator";

export const MOTS_UN_OU_UNE_GAME_CODE = "mots.un_ou_une";

export const motsUnOuUneGame: GameDefinition = {
  code: MOTS_UN_OU_UNE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateUnOuUneExercise(context),
  component: MotsUnOuUneGame,
};
