import type { GameDefinition } from "../../types/game";
import MemoireGame from "./MemoireGame.vue";
import { generateMemoireExercise } from "./memoireExerciseGenerator";

export const MEMOIRE_GAME_CODE = "nombres.memoire_calculs";

/** One exercise is one whole board: the answer is sent once, when the board ends. The mistakes are the tries. */
export const memoireGame: GameDefinition = {
  code: MEMOIRE_GAME_CODE,
  supportedCorrectionModes: ["at_next_question"],
  generateExercise: (context) => generateMemoireExercise(context),
  component: MemoireGame,
};
