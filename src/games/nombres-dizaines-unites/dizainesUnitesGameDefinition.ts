import type { GameDefinition } from "../../types/game";
import DizainesUnitesGame from "./DizainesUnitesGame.vue";
import { generateDizainesUnitesExercise } from "./dizainesUnitesExerciseGenerator";

export const DIZAINES_UNITES_GAME_CODE = "nombres.dizaines_et_unites";

export const dizainesUnitesGame: GameDefinition = {
  code: DIZAINES_UNITES_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateDizainesUnitesExercise(context),
  component: DizainesUnitesGame,
};
