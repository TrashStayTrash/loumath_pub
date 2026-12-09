import type { GameDefinition } from "../../types/game";
import MotsSyllabesGame from "./MotsSyllabesGame.vue";
import { generateSyllableExercise } from "./syllableGenerator";

export const MOTS_SYLLABES_GAME_CODE = "mots.syllabes";

export const motsSyllabesGame: GameDefinition = {
  code: MOTS_SYLLABES_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateSyllableExercise(context),
  component: MotsSyllabesGame,
};
