import type { GameDefinition } from "../../types/game";
import PairImpairGame from "./PairImpairGame.vue";
import { generatePairImpairExercise } from "./pairImpairExerciseGenerator";
import { explainPairImpairMistake } from "./pairImpairMistakeTip";

export const PAIR_IMPAIR_GAME_CODE = "nombres.pair_impair";

export const pairImpairGame: GameDefinition = {
  code: PAIR_IMPAIR_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generatePairImpairExercise(context),
  explainMistake: explainPairImpairMistake,
  component: PairImpairGame,
};
