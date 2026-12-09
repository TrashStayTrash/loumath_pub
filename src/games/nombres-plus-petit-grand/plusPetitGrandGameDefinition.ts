import type { GameDefinition } from "../../types/game";
import PlusPetitGrandGame from "./PlusPetitGrandGame.vue";
import { generatePlusPetitGrandExercise } from "./plusPetitGrandExerciseGenerator";

export const PLUS_PETIT_GRAND_GAME_CODE = "nombres.plus_petit_ou_plus_grand";

export const plusPetitGrandGame: GameDefinition = {
  code: PLUS_PETIT_GRAND_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generatePlusPetitGrandExercise(context),
  component: PlusPetitGrandGame,
};
