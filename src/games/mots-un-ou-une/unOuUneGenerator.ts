import { FIRST_YEAR_NOUNS, SECOND_YEAR_NOUNS, type GenderedNoun } from "../../data/words/nounsWithGender";
import { shuffle, type RandomSource } from "../../helpers/shuffle";
import { pickUnusedItem } from "../../helpers/pickUnusedItem";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

const SECOND_YEAR_LEVEL = 2;
const DEFINITE_LEVEL = 3;
const ELISION_LEVEL = 4;
const PLURAL_LEVEL = 5;
const PLURAL_CHANCE = 0.3;
const VOWEL_START = /^[aeiouyàâéèêîôhœ]/i;
const IRREGULAR_PLURAL_END = /(s|x|z|al|au|eu)$/;
const ELISION = "l’";
const TILES_BY_LEVEL: string[][] = [["un", "une"], ["un", "une"], ["le", "la"], ["le", "la", ELISION], ["le", "la", ELISION, "les"]];

function nounsFor(effectiveLevel: number): GenderedNoun[] {
  if (effectiveLevel === 1) return FIRST_YEAR_NOUNS;
  if (effectiveLevel === SECOND_YEAR_LEVEL) return SECOND_YEAR_NOUNS;
  const all = [...FIRST_YEAR_NOUNS, ...SECOND_YEAR_NOUNS];
  return effectiveLevel < ELISION_LEVEL ? all.filter((noun) => !VOWEL_START.test(noun.word)) : all;
}

function pickArticle(noun: GenderedNoun, effectiveLevel: number, isPlural: boolean): string {
  if (isPlural) return "les";
  if (effectiveLevel >= ELISION_LEVEL && VOWEL_START.test(noun.word)) return ELISION;
  const definite = effectiveLevel >= DEFINITE_LEVEL;
  if (noun.gender === "m") return definite ? "le" : "un";
  return definite ? "la" : "une";
}

function explain(noun: GenderedNoun, shownWord: string, article: string): string {
  if (article === "les") return readText("unOuUne.explanation.plural", { word: shownWord });
  if (article === ELISION) return readText("unOuUne.explanation.elision", { word: shownWord });
  return readText(noun.gender === "m" ? "unOuUne.explanation.m" : "unOuUne.explanation.f", { article, word: shownWord });
}

export function generateUnOuUneExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const nouns = nounsFor(effectiveLevel);
  const noun = pickUnusedItem(nouns, (item) => item.word, context.usedItemKeys, random);
  const isPlural = effectiveLevel >= PLURAL_LEVEL && !IRREGULAR_PLURAL_END.test(noun.word) && random() < PLURAL_CHANCE;
  const shownWord = isPlural ? `${noun.word}s` : noun.word;
  const article = pickArticle(noun, effectiveLevel, isPlural);
  const tiles = TILES_BY_LEVEL[effectiveLevel - 1] ?? TILES_BY_LEVEL[TILES_BY_LEVEL.length - 1];
  return {
    statement: { word: shownWord, tiles: shuffle(tiles, random), definite: effectiveLevel >= DEFINITE_LEVEL },
    rightAnswer: article,
    itemKey: noun.word,
    explanation: explain(noun, shownWord, article),
  };
}
