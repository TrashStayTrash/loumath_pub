import type { GameDefinition } from "../../types/game";
import ImagesEtMotsGame from "./ImagesEtMotsGame.vue";
import { generateImagesEtMotsExercise } from "./imagesEtMotsGenerator";
import { explainImagesEtMotsMistake } from "./imagesEtMotsMistakeTip";

export const IMAGES_ET_MOTS_GAME_CODE = "anglais.images_et_mots";

export const imagesEtMotsGame: GameDefinition = {
  code: IMAGES_ET_MOTS_GAME_CODE,
  supportedCorrectionModes: ["each_gesture", "at_choice", "at_verify", "at_next_question"],
  generateExercise: (context) => generateImagesEtMotsExercise(context),
  explainMistake: explainImagesEtMotsMistake,
  component: ImagesEtMotsGame,
};
