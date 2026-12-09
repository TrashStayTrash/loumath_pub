import { isTypeableWord } from "./dictationWords";
import type { useDictationListsStore } from "../stores/dictationListsStore";
import { shuffle, type RandomSource } from "./shuffle";

/** Share of the draws taken from the primary list at levels 2 to 5 of the weekly dictation. */
export const PRIMARY_LIST_SHARE = 0.6;
/** Share of the draws taken from the custom words of the year in Mini-dictée, when the year has some. */
export const MINI_DICTEE_CUSTOM_SHARE = 0.5;
/** Distinct words needed for one series. */
export const MINIMUM_DISTINCT_WORDS = 10;

export interface YearListWords {
  primaryWords: string[];
  otherListsWords: string[][];
}

function typeableUnique(words: readonly string[]): string[] {
  return [...new Set(words)].filter(isTypeableWord);
}

/** The lists drawn at a level: the primary one plus min(level - 1, others available) other lists, chosen at random. */
export function pickListPool(level: number, lists: YearListWords, random: RandomSource = Math.random): YearListWords {
  const otherCount = Math.min(level - 1, lists.otherListsWords.length);
  return { primaryWords: lists.primaryWords, otherListsWords: shuffle(lists.otherListsWords, random).slice(0, otherCount) };
}

/** Every typeable custom word of the year, all lists as one pool. */
export function allCustomWords(lists: YearListWords): string[] {
  return typeableUnique([...lists.primaryWords, ...lists.otherListsWords.flat()]);
}

/**
 * Words the weekly dictation may draw for one exercise: never a word already used in the run, never a word
 * that cannot be typed. Completed with the Ministry words when the pool has fewer than 10 distinct words.
 */
export function weeklyDictationCandidates(
  level: number,
  lists: YearListWords,
  ministryWords: readonly string[],
  usedItemKeys: readonly string[],
  random: RandomSource = Math.random,
): string[] {
  const pool = pickListPool(level, lists, random);
  const primary = typeableUnique(pool.primaryWords);
  const others = typeableUnique(pool.otherListsWords.flat()).filter((word) => !primary.includes(word));
  const complement = primary.length + others.length < MINIMUM_DISTINCT_WORDS
    ? typeableUnique(ministryWords).filter((word) => !primary.includes(word) && !others.includes(word))
    : [];
  const unused = (words: string[]) => words.filter((word) => !usedItemKeys.includes(word));
  const wantsPrimary = others.length === 0 || random() < PRIMARY_LIST_SHARE;
  const groups = wantsPrimary ? [primary, others, complement] : [others, primary, complement];
  const firstGroup = groups.map(unused).find((group) => group.length > 0);
  return firstGroup ?? unused([...primary, ...others, ...complement]);
}

/** Candidate words of Mini-dictée: the custom words by share when the year has some, else the Ministry words. */
export function miniDicteeCandidates(
  ministryCandidates: string[],
  lists: YearListWords,
  random: RandomSource = Math.random,
): string[] {
  const custom = allCustomWords(lists);
  return custom.length > 0 && (ministryCandidates.length === 0 || random() < MINI_DICTEE_CUSTOM_SHARE) ? custom : ministryCandidates;
}

/** Loads the custom lists of the study year; a loading error leaves the game without custom words. */
export async function loadYearListWords(
  listsStore: ReturnType<typeof useDictationListsStore>,
  studyYear: number | null,
): Promise<YearListWords> {
  if (studyYear === null) return { primaryWords: [], otherListsWords: [] };
  await listsStore.load(studyYear);
  const primary = listsStore.lists.find((list) => list.isPrimary);
  const others = listsStore.lists.filter((list) => !list.isPrimary);
  return { primaryWords: primary?.words ?? [], otherListsWords: others.map((list) => list.words) };
}
