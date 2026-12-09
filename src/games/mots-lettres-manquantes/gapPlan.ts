import type { RandomSource } from "../../helpers/alphabet";

/** Sounds written with several letters that the first two levels hide. */
const STUDIED_SOUNDS = ["eau", "ou", "on", "an", "en", "in", "ch", "oi", "au", "ai", "eu", "ei", "ph", "gn", "qu"];
const WORD_LETTERS = /^[a-zàâäçéèêëîïôöùûüÿœæ]+$/;
const MINIMUM_LENGTH_BY_LEVEL = [3, 3, 4, 6, 6];
const MAXIMUM_WORD_LENGTH = 11;
const FIRST_LEVEL_HIDING_WHOLE_SOUND = 2;
const LAST_LEVEL_WITH_SOUND = 2;
const MIDDLE_GAP_LEVEL = 5;
const FIRST_LEVEL_WITH_SEVERAL_LETTERS = 3;
const GAP_COUNT_FIRST_LEVELS = 3;
const GAP_COUNT_LAST_LEVELS = 4;

export interface GapPlan {
  /** Positions of the missing letters, in increasing order. */
  gaps: number[];
  /** The sound the missing letters belong to, or null. */
  sound: string | null;
}

interface SoundPlace {
  sound: string;
  start: number;
}

function soundPlaces(word: string): SoundPlace[] {
  const places: SoundPlace[] = [];
  for (const sound of STUDIED_SOUNDS) {
    for (let start = word.indexOf(sound); start !== -1; start = word.indexOf(sound, start + 1)) places.push({ sound, start });
  }
  return places;
}

function pickIndex(count: number, random: RandomSource): number {
  return Math.floor(random() * count);
}

/** Words that can carry the gaps of a level (plain letters, long enough, with a sound for levels 1 and 2). */
export function wordsForLevel(words: readonly string[], effectiveLevel: number): string[] {
  const minimum = MINIMUM_LENGTH_BY_LEVEL[effectiveLevel - 1];
  return words.filter((word) => {
    const isFit = WORD_LETTERS.test(word) && word.length >= minimum && word.length <= MAXIMUM_WORD_LENGTH;
    return isFit && (effectiveLevel > LAST_LEVEL_WITH_SOUND || soundPlaces(word).length > 0);
  });
}

function pickDistinctPositions(candidates: number[], count: number, random: RandomSource): number[] {
  const remaining = [...candidates];
  const chosen: number[] = [];
  while (chosen.length < count && remaining.length > 0) chosen.push(...remaining.splice(pickIndex(remaining.length, random), 1));
  return chosen.sort((first, second) => first - second);
}

/** Where the gaps go for a level. The word must come from wordsForLevel. */
export function planGaps(word: string, effectiveLevel: number, random: RandomSource): GapPlan {
  const length = [...word].length;
  const positions = Array.from({ length }, (_, position) => position);
  if (effectiveLevel <= LAST_LEVEL_WITH_SOUND) {
    const places = soundPlaces(word);
    const place = places[pickIndex(places.length, random)];
    const soundPositions = positions.slice(place.start, place.start + place.sound.length);
    const gaps = effectiveLevel >= FIRST_LEVEL_HIDING_WHOLE_SOUND ? soundPositions : [soundPositions[pickIndex(soundPositions.length, random)]];
    return { gaps, sound: place.sound };
  }
  if (effectiveLevel === MIDDLE_GAP_LEVEL) {
    const start = 1 + pickIndex(length - GAP_COUNT_LAST_LEVELS - 1, random);
    return { gaps: positions.slice(start, start + GAP_COUNT_LAST_LEVELS), sound: null };
  }
  if (effectiveLevel === FIRST_LEVEL_WITH_SEVERAL_LETTERS) {
    return { gaps: [0, ...pickDistinctPositions(positions.slice(1), GAP_COUNT_FIRST_LEVELS - 1, random)], sound: null };
  }
  return { gaps: pickDistinctPositions(positions, GAP_COUNT_LAST_LEVELS, random), sound: null };
}
