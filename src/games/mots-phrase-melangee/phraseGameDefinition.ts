import type { GameDefinition } from "../../types/game";
import MotsPhraseMelangeeGame from "./MotsPhraseMelangeeGame.vue";
import { generatePhraseExercise } from "./phraseGenerator";

export const MOTS_PHRASE_MELANGEE_GAME_CODE = "mots.phrase_melangee";

export const motsPhraseMelangeeGame: GameDefinition = {
  code: MOTS_PHRASE_MELANGEE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generatePhraseExercise(context),
  component: MotsPhraseMelangeeGame,
};
