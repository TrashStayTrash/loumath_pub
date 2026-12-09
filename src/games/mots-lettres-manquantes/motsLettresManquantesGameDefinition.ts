import type { GameDefinition } from "../../types/game";
import MotsLettresManquantesGame from "./MotsLettresManquantesGame.vue";
import { generateMissingLettersExercise } from "./missingLettersGenerator";

export const MOTS_LETTRES_MANQUANTES_GAME_CODE = "mots.lettres_manquantes";

export const motsLettresManquantesGame: GameDefinition = {
  code: MOTS_LETTRES_MANQUANTES_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateMissingLettersExercise(context),
  component: MotsLettresManquantesGame,
};
