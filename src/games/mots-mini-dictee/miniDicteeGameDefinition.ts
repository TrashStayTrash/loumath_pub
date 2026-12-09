import type { GameDefinition } from "../../types/game";
import DictationGame from "../../components/DictationGame.vue";
import { generateMiniDicteeExercise } from "./miniDicteeGenerator";

export const MOTS_MINI_DICTEE_GAME_CODE = "mots.mini_dictee";

export const motsMiniDicteeGame: GameDefinition = {
  code: MOTS_MINI_DICTEE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateMiniDicteeExercise(context),
  component: DictationGame,
};
