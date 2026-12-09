import { englishWords } from "../../data/english/englishWords";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise } from "../../types/game";

/**
 * Tip after a wrong placement. The answer is "word:imageWord" (for example "cat:dog").
 * Null for any other answer, so the engine falls back to the plain explanation.
 */
export function explainImagesEtMotsMistake(_exercise: GeneratedExercise, givenAnswer: string): string | null {
  const [word, imageWord] = givenAnswer.split(":");
  const placed = englishWords.find((entry) => entry.word === word);
  const image = englishWords.find((entry) => entry.word === imageWord);
  if (placed === undefined || image === undefined) return null;
  return readText("anglaisImages.mistake", {
    word: placed.word,
    french: placed.french,
    image: image.word,
    imageFrench: image.french,
  });
}
