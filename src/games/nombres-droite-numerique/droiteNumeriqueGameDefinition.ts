import type { GameDefinition } from "../../types/game";
import DroiteNumeriqueGame from "./DroiteNumeriqueGame.vue";
import { generateDroiteNumeriqueExercise } from "./droiteNumeriqueExerciseGenerator";
import { explainDroiteNumeriqueMistake } from "./droiteNumeriqueMistake";

export const DROITE_NUMERIQUE_GAME_CODE = "nombres.droite_numerique";

export const droiteNumeriqueGame: GameDefinition = {
  code: DROITE_NUMERIQUE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateDroiteNumeriqueExercise(context),
  explainMistake: explainDroiteNumeriqueMistake,
  component: DroiteNumeriqueGame,
};
