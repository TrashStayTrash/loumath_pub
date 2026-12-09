import { THREE_SYLLABLE_WORDS, TWO_SYLLABLE_WORDS } from "../../data/syllables/syllableWords";
import { shuffleLetters, type RandomSource } from "../../helpers/alphabet";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

export const SYLLABLE_SEPARATOR = "-";
const THREE_SYLLABLE_LEVEL = 3;
const DECOYS_BY_LEVEL = [0, 2, 3, 3, 4];

function decoysFor(syllables: string[], count: number, random: RandomSource): string[] {
  const pool = [...new Set([...TWO_SYLLABLE_WORDS, ...THREE_SYLLABLE_WORDS].flat())].filter((item) => !syllables.includes(item));
  return shuffleLetters(pool, random).slice(0, count);
}

export function generateSyllableExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const words = effectiveLevel >= THREE_SYLLABLE_LEVEL ? THREE_SYLLABLE_WORDS : TWO_SYLLABLE_WORDS;
  const syllables = words[Math.floor(random() * words.length)];
  if (syllables === undefined) throw new Error("Liste vide pour les syllabes.");
  const word = syllables.join("");
  const tiles = shuffleLetters([...syllables, ...decoysFor(syllables, DECOYS_BY_LEVEL[effectiveLevel - 1] ?? 4, random)], random);
  return {
    statement: { word, slots: syllables.length, tiles, showWord: effectiveLevel < THREE_SYLLABLE_LEVEL },
    rightAnswer: syllables.join(SYLLABLE_SEPARATOR),
    explanation: readText("syllabes.explanation", { word, syllables: syllables.join(` ${SYLLABLE_SEPARATOR} `) }),
  };
}
