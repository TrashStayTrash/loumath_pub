import { SOUND_WORDS, SPELLING_CHOICES, SPELLING_WORDS, type MysterySoundWord } from "../../data/letters/mysterySoundWords";
import { shuffleLetters, type RandomSource } from "../../helpers/alphabet";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

const SOUNDS_BY_LEVEL: string[][] = [["on", "an"], ["on", "an", "ou", "oi"], ["on", "an", "ou", "oi", "in"]];
const SPELLING_LEVEL = 4;

function pickOne<Item>(items: Item[], random: RandomSource): Item {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error("Liste vide pour le son mystère.");
  return item;
}

function soundExercise(effectiveLevel: number, random: RandomSource): GeneratedExercise {
  const sounds = SOUNDS_BY_LEVEL[effectiveLevel - 1] ?? SOUNDS_BY_LEVEL[2];
  const sound = pickOne(sounds, random);
  const entry = pickOne(SOUND_WORDS[sound], random);
  return build("sound", sound, entry, shuffleLetters(sounds, random), readText("sonMystere.explanationSound", { word: wordOf(entry), sound }));
}

function spellingExercise(effectiveLevel: number, random: RandomSource): GeneratedExercise {
  const family = effectiveLevel === SPELLING_LEVEL ? "o" : "nasal";
  const entry = pickOne(SPELLING_WORDS[family], random);
  const choices = shuffleLetters(SPELLING_CHOICES[family], random);
  return build("spelling", entry.spelling, entry, choices, readText("sonMystere.explanationSpelling", { word: wordOf(entry), spelling: entry.spelling }));
}

function wordOf(entry: MysterySoundWord): string {
  return `${entry.before}${entry.spelling}${entry.after}`;
}

function build(kind: string, rightAnswer: string, entry: MysterySoundWord, choices: string[], explanation: string): GeneratedExercise {
  return {
    statement: { kind, before: entry.before, after: entry.after, word: wordOf(entry), choices },
    rightAnswer,
    explanation,
  };
}

export function generateSonMystereExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  return context.effectiveLevel >= SPELLING_LEVEL ? spellingExercise(context.effectiveLevel, random) : soundExercise(context.effectiveLevel, random);
}
