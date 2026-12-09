import type { GameDefinition } from "../../types/game";
import LettresLettreManquanteGame from "./LettresLettreManquanteGame.vue";
import { generateLettreManquanteExercise } from "./lettreManquanteGenerator";

export const LETTRES_LETTRE_MANQUANTE_GAME_CODE = "lettres.lettre_manquante";

export const lettresLettreManquanteGame: GameDefinition = {
  code: LETTRES_LETTRE_MANQUANTE_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateLettreManquanteExercise(context),
  component: LettresLettreManquanteGame,
};
