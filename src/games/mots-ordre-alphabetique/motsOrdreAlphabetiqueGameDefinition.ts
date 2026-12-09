import type { GameDefinition } from "../../types/game";
import MotsOrdreAlphabetiqueGame from "./MotsOrdreAlphabetiqueGame.vue";
import { generateOrderingExercise } from "./orderingExerciseGenerator";

export const MOTS_ORDRE_ALPHABETIQUE_GAME_CODE = "mots.ordre_alphabetique";

export const motsOrdreAlphabetiqueGame: GameDefinition = {
  code: MOTS_ORDRE_ALPHABETIQUE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateOrderingExercise(context),
  component: MotsOrdreAlphabetiqueGame,
};
