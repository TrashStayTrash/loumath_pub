import { ENGLISH_THEME_CODES, type EnglishThemeCode, type EnglishWord } from "../../data/english/englishTypes";
import { englishWordsOfThemes } from "../../data/english/englishWords";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { shuffle, type RandomSource } from "../../helpers/shuffle";
import type { AnglaisMemoireWordMode } from "./anglaisMemoireDeck";

/** Pairs per effective level, and how the word is given (level 4 spoken, level 5 only heard). */
const PLAN_BY_LEVEL: Record<number, { pairs: number; wordMode: AnglaisMemoireWordMode }> = {
  1: { pairs: 3, wordMode: "shown" },
  2: { pairs: 4, wordMode: "shown" },
  3: { pairs: 5, wordMode: "shown" },
  4: { pairs: 6, wordMode: "spoken" },
  5: { pairs: 6, wordMode: "heard" },
};

function isThemeCode(code: string): code is EnglishThemeCode {
  return (ENGLISH_THEME_CODES as readonly string[]).includes(code);
}

function drawWords(context: GeneratorContext, pairs: number, random: RandomSource): EnglishWord[] {
  const themes = context.englishThemes.filter(isThemeCode);
  if (themes.length === 0) throw new Error(readText("anglaisMemoire.noTheme"));
  const available = shuffle(englishWordsOfThemes(themes), random);
  if (available.length < pairs) throw new Error(readText("anglaisMemoire.notEnoughWords", { count: pairs }));
  return available.slice(0, pairs);
}

export function generateAnglaisMemoireExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const plan = PLAN_BY_LEVEL[context.effectiveLevel];
  if (plan === undefined) throw new Error(`Aucun plan de mémoire d’anglais pour le niveau ${context.effectiveLevel}.`);
  const words = drawWords(context, plan.pairs, random);
  const cards = words.flatMap((entry, pairIndex) => [
    { pairIndex, kind: "word", word: entry.word },
    { pairIndex, kind: "image", word: entry.word },
  ]);
  const deck = shuffle(cards, random);
  const pairsText = words.map((entry) => `${entry.word} = ${entry.french}`).join(" ; ");
  return {
    statement: {
      pairs: plan.pairs,
      wordMode: plan.wordMode,
      deckPairs: deck.map((card) => card.pairIndex),
      deckKinds: deck.map((card) => card.kind),
      deckWords: deck.map((card) => card.word),
    },
    rightAnswer: pairsText,
    explanation: readText("anglaisMemoire.explain", { pairs: pairsText }),
  };
}
