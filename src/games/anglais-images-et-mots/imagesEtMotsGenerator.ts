import { englishWords, englishWordsOfThemes } from "../../data/english/englishWords";
import { ENGLISH_THEME_CODES, type EnglishThemeCode, type EnglishWord } from "../../data/english/englishTypes";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { shuffle, type RandomSource } from "../../helpers/shuffle";

const IMAGES_PER_LEVEL = [3, 4, 4, 5, 6];
const FIRST_LEVEL_WITH_TRAPS = 3;
const TRAP_COUNT = 2;

function toThemeCodes(themes: string[]): EnglishThemeCode[] {
  return ENGLISH_THEME_CODES.filter((code) => themes.includes(code));
}

/** Words of the chosen themes first; any other word is only used to complete the traps. */
function drawTraps(chosen: EnglishWord[], pool: EnglishWord[], random: RandomSource): EnglishWord[] {
  const unused = (entry: EnglishWord) => !chosen.includes(entry);
  const candidates = shuffle(pool.filter(unused), random);
  const others = shuffle(englishWords.filter((entry) => unused(entry) && !candidates.includes(entry)), random);
  return [...candidates, ...others].slice(0, TRAP_COUNT);
}

export function generateImagesEtMotsExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const pool = englishWordsOfThemes(toThemeCodes(context.englishThemes));
  const imageCount = IMAGES_PER_LEVEL[context.effectiveLevel - 1];
  if (pool.length < imageCount) {
    throw new Error(`Images et mots demande au moins ${imageCount} mots anglais : choisis plus de thèmes dans les paramètres.`);
  }
  const shuffledPool = shuffle(pool, random);
  const images = shuffledPool.slice(0, imageCount);
  const traps = context.effectiveLevel >= FIRST_LEVEL_WITH_TRAPS ? drawTraps(images, shuffledPool, random) : [];
  const imageWords = images.map((entry) => entry.word);
  return {
    statement: {
      images: imageWords,
      bank: shuffle([...imageWords, ...traps.map((entry) => entry.word)], random),
    },
    rightAnswer: imageWords.join(","),
    explanation: readText("anglaisImages.explanation", {
      pairs: images.map((entry) => `${entry.word} = ${entry.french}`).join(", "),
    }),
  };
}
