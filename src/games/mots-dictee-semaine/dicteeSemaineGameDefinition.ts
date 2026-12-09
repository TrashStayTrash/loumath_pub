import type { GameDefinition } from "../../types/game";
import DictationGame from "../../components/DictationGame.vue";
import { generateDicteeSemaineExercise } from "./dicteeSemaineGenerator";

export const MOTS_DICTEE_SEMAINE_GAME_CODE = "mots.dictee_semaine";

export const motsDicteeSemaineGame: GameDefinition = {
  code: MOTS_DICTEE_SEMAINE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateDicteeSemaineExercise(context),
  component: DictationGame,
};
