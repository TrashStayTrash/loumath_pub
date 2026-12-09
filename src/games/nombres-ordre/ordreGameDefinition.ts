import type { GameDefinition } from "../../types/game";
import OrdreGame from "./OrdreGame.vue";
import { generateOrdreExercise } from "./ordreExerciseGenerator";

export const ORDRE_GAME_CODE = "nombres.mets_en_ordre";

export const ordreGame: GameDefinition = {
  code: ORDRE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateOrdreExercise(context),
  component: OrdreGame,
};
