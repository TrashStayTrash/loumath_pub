import { SHORT_SENTENCES, type SentencePunctuation } from "../../data/sentences/shortSentences";
import { shuffle, type RandomSource } from "../../helpers/shuffle";
import { pickUnusedItem } from "../../helpers/pickUnusedItem";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

export const PHRASE_SEPARATOR = "|";
export const ALL_PUNCTUATION: SentencePunctuation[] = [".", "?", "!"];
const WORD_COUNT_BY_LEVEL = [3, 4, 5, 6, 6];
const PUNCTUATION_LEVEL = 5;
const MAX_SHUFFLE_TRIES = 10;
const PUNCTUATION_NAME_KEYS = {
  ".": "phrase.punctuation.point",
  "?": "phrase.punctuation.question",
  "!": "phrase.punctuation.exclamation",
} as const;

/** A shuffle that differs from the right order (bounded tries, then a rotation). */
function shuffleAwayFrom(words: string[], random: RandomSource): string[] {
  for (let attempt = 0; attempt < MAX_SHUFFLE_TRIES; attempt++) {
    const shuffled = shuffle(words, random);
    if (shuffled.join(PHRASE_SEPARATOR) !== words.join(PHRASE_SEPARATOR)) return shuffled;
  }
  return [...words.slice(1), words[0]];
}

export function generatePhraseExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const wordCount = WORD_COUNT_BY_LEVEL[effectiveLevel - 1] ?? WORD_COUNT_BY_LEVEL[WORD_COUNT_BY_LEVEL.length - 1];
  const candidates = SHORT_SENTENCES.filter((sentence) => sentence.words.length === wordCount);
  if (candidates.length === 0) throw new Error(`Aucune phrase de ${wordCount} mots.`);
  const sentence = pickUnusedItem(candidates, (item) => item.words.join(" "), context.usedItemKeys, random);
  const placePunctuation = effectiveLevel >= PUNCTUATION_LEVEL;
  const tiles = shuffleAwayFrom(sentence.words, random);
  const answerParts = placePunctuation ? [...sentence.words, sentence.punctuation] : sentence.words;
  return {
    statement: {
      tiles: placePunctuation ? [...tiles, ...ALL_PUNCTUATION] : tiles,
      wordCount,
      punctuation: sentence.punctuation,
      placePunctuation,
      sentence: `${sentence.words.join(" ")}${sentence.punctuation}`,
    },
    rightAnswer: answerParts.join(PHRASE_SEPARATOR),
    itemKey: sentence.words.join(" "),
    explanation: readText("phrase.explanation", {
      sentence: `${sentence.words.join(" ")}${sentence.punctuation}`,
      punctuation: readText(PUNCTUATION_NAME_KEYS[sentence.punctuation]),
    }),
  };
}
