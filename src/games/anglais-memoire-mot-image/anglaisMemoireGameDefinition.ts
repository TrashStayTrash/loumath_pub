import type { GameDefinition } from "../../types/game";
import AnglaisMemoireGame from "./AnglaisMemoireGame.vue";
import { generateAnglaisMemoireExercise } from "./anglaisMemoireExerciseGenerator";

export const ANGLAIS_MEMOIRE_GAME_CODE = "anglais.memoire_mot_image";

/** One exercise is one whole board: the answer is sent once, when the board ends. The mistakes are the tries. */
export const anglaisMemoireGame: GameDefinition = {
  code: ANGLAIS_MEMOIRE_GAME_CODE,
  supportedCorrectionModes: ["at_next_question"],
  generateExercise: (context) => generateAnglaisMemoireExercise(context),
  component: AnglaisMemoireGame,
};
