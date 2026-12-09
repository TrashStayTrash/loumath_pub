import { SOUND_WORDS, SPELLING_CHOICES, SPELLING_WORDS, type MysterySoundWord } from "../../data/letters/mysterySoundWords";
import { listUnusedItems, pickUnusedItem } from "../../helpers/pickUnusedItem";
import { shuffle, type RandomSource } from "../../helpers/shuffle";
import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";

const SOUNDS_BY_LEVEL: string[][] = [["on", "an"], ["on", "an", "ou", "oi"], ["on", "an", "ou", "oi", "in"]];
const SPELLING_LEVEL = 4;

interface SoundCandidate {
  sound: string;
  entry: MysterySoundWord;
}

function soundExercise(context: GeneratorContext, random: RandomSource): GeneratedExercise {
  const sounds = SOUNDS_BY_LEVEL[context.effectiveLevel - 1] ?? SOUNDS_BY_LEVEL[2];
  const pool: SoundCandidate[] = sounds.flatMap((sound) => SOUND_WORDS[sound].map((entry) => ({ sound, entry })));
  const allowed = listUnusedItems(pool, (candidate) => wordOf(candidate.entry), context.usedItemKeys);
  const soundsLeft = sounds.filter((name) => allowed.some((candidate) => candidate.sound === name));
  const sound = soundsLeft[Math.floor(random() * soundsLeft.length)];
  const words = allowed.filter((candidate) => candidate.sound === sound);
  const { entry } = words[Math.floor(random() * words.length)];
  return build("sound", sound, entry, shuffle(sounds, random), readText("sonMystere.explanationSound", { word: wordOf(entry), sound }));
}

function spellingExercise(context: GeneratorContext, random: RandomSource): GeneratedExercise {
  const family = context.effectiveLevel === SPELLING_LEVEL ? "o" : "nasal";
  const entry = pickUnusedItem(SPELLING_WORDS[family], wordOf, context.usedItemKeys, random);
  const choices = shuffle(SPELLING_CHOICES[family], random);
  return build("spelling", entry.spelling, entry, choices, readText("sonMystere.explanationSpelling", { word: wordOf(entry), spelling: entry.spelling }));
}

function wordOf(entry: MysterySoundWord): string {
  return `${entry.before}${entry.spelling}${entry.after}`;
}

function build(kind: string, rightAnswer: string, entry: MysterySoundWord, choices: string[], explanation: string): GeneratedExercise {
  return {
    itemKey: wordOf(entry),
    statement: { kind, before: entry.before, after: entry.after, word: wordOf(entry), choices },
    rightAnswer,
    explanation,
  };
}

export function generateSonMystereExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  return context.effectiveLevel >= SPELLING_LEVEL ? spellingExercise(context, random) : soundExercise(context, random);
}
