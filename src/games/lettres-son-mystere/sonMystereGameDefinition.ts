import type { GameDefinition } from "../../types/game";
import LettresSonMystereGame from "./LettresSonMystereGame.vue";
import { generateSonMystereExercise } from "./sonMystereGenerator";
import { explainSonMystereMistake } from "./sonMystereMistakeTip";

export const LETTRES_SON_MYSTERE_GAME_CODE = "lettres.son_mystere";

export const lettresSonMystereGame: GameDefinition = {
  code: LETTRES_SON_MYSTERE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateSonMystereExercise(context),
  explainMistake: explainSonMystereMistake,
  component: LettresSonMystereGame,
};
