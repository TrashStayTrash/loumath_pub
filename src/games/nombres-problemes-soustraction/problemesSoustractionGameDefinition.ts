import { explainStoryMistake, generateStoryExercise } from "../../helpers/storyExercise";
import type { GameDefinition } from "../../types/game";
import ProblemesSoustractionGame from "./ProblemesSoustractionGame.vue";

export const PROBLEMES_SOUSTRACTION_GAME_CODE = "nombres.problemes_soustraction";

const MIXED_LEVEL = 5;
const ADDITION_STORY_CHANCE = 0.3;

export const problemesSoustractionGame: GameDefinition = {
  code: PROBLEMES_SOUSTRACTION_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => {
    const mixesAddition = context.effectiveLevel >= MIXED_LEVEL && Math.random() < ADDITION_STORY_CHANCE;
    return generateStoryExercise(context, mixesAddition ? "add" : "subtract");
  },
  explainMistake: explainStoryMistake,
  component: ProblemesSoustractionGame,
};
