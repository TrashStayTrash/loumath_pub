import { readText } from "../../helpers/readText";
import type { GameDefinition } from "../../types/game";
import HeureGame from "./HeureGame.vue";
import { generateHeureExercise } from "./heureExerciseGenerator";
import { hourOfClockMinutes, MINUTES_PER_MARK, minutesOfClockMinutes } from "./heureTime";

export const HEURE_GAME_CODE = "nombres.heure";

export const heureGame: GameDefinition = {
  code: HEURE_GAME_CODE,
  supportedCorrectionModes: ["at_verify", "at_next_question"],
  generateExercise: (context) => generateHeureExercise(context),
  explainMistake: (exercise, givenAnswer) => {
    const given = Number(givenAnswer);
    const target = Number(exercise.rightAnswer);
    const sameHour = hourOfClockMinutes(given) === hourOfClockMinutes(target);
    const sameMinutes = minutesOfClockMinutes(given) === minutesOfClockMinutes(target);
    if (sameHour === sameMinutes) return null;
    if (sameHour) return readText("heure.wrongMinuteHand", { mark: minutesOfClockMinutes(target) / MINUTES_PER_MARK });
    return readText("heure.wrongHourHand", { hour: hourOfClockMinutes(target) });
  },
  component: HeureGame,
};
