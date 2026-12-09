import { readText } from "../../helpers/readText";
import type { GameDefinition } from "../../types/game";
import MonnaieGame from "./MonnaieGame.vue";
import { generateMonnaieExercise } from "./monnaieExerciseGenerator";
import { formatMoney } from "./monnaieMoney";

export const MONNAIE_GAME_CODE = "nombres.monnaie";

export const monnaieGame: GameDefinition = {
  code: MONNAIE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateMonnaieExercise(context),
  explainMistake: (exercise, givenAnswer) => {
    const given = Number(givenAnswer);
    const target = Number(exercise.rightAnswer);
    if (given === target) return null;
    return readText(given < target ? "monnaie.tooLittle" : "monnaie.tooMuch", {
      given: formatMoney(given),
      target: formatMoney(target),
      difference: formatMoney(Math.abs(target - given)),
    });
  },
  component: MonnaieGame,
};
