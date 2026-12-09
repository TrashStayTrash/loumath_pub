import { explainStoryMistake, generateStoryExercise } from "../../helpers/storyExercise";
import type { GameDefinition } from "../../types/game";
import ProblemesAdditionGame from "./ProblemesAdditionGame.vue";

export const PROBLEMES_ADDITION_GAME_CODE = "nombres.problemes_addition";

export const problemesAdditionGame: GameDefinition = {
  code: PROBLEMES_ADDITION_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateStoryExercise(context, "add"),
  explainMistake: explainStoryMistake,
  component: ProblemesAdditionGame,
};
