import { readText } from "../../helpers/readText";
import { ALPHABET } from "../../helpers/alphabet";
import { shuffle, type RandomSource } from "../../helpers/shuffle";
import type { PoolWord } from "./wordPool";

export interface SelectionPlan {
  /** Smallest distance in the alphabet between two first letters. */
  minimumGap: number;
  /** Number of consecutive alphabet letters holding every first letter, or null for the whole alphabet. */
  window: number | null;
  /** Letters that two words start with: those words differ at the second letter. */
  sharedLetterCount: number;
}

const ATTEMPTS_PER_RELAXATION = 20;

function groupByFirstLetter(pool: readonly PoolWord[]): Map<string, PoolWord[]> {
  const groups = new Map<string, PoolWord[]>();
  for (const entry of pool) groups.set(entry.key[0], [...(groups.get(entry.key[0]) ?? []), entry]);
  return groups;
}

/** Two words of the group that differ at their second letter, or null. */
function pickSharedPair(group: readonly PoolWord[], random: RandomSource): PoolWord[] | null {
  const order = shuffle(group.map((_, index) => String(index)), random).map((index) => group[Number(index)]);
  const first = order.find((entry) => entry.key.length > 1);
  if (first === undefined) return null;
  const second = order.find((entry) => entry.key.length > 1 && entry.key[1] !== first.key[1]);
  return second === undefined ? null : [first, second];
}

function pickOne(group: readonly PoolWord[], random: RandomSource): PoolWord {
  return group[Math.floor(random() * group.length)];
}

function tryOnce(groups: Map<string, PoolWord[]>, wordCount: number, gap: number, window: number, sharedCount: number, random: RandomSource): PoolWord[] | null {
  const letters = ALPHABET.filter((letter) => groups.has(letter));
  const startIndex = Math.floor(random() * ALPHABET.length);
  const candidates = shuffle(letters.filter((letter) => ALPHABET.indexOf(letter) >= startIndex && ALPHABET.indexOf(letter) < startIndex + window), random);
  const chosen: string[] = [];
  const shared = new Map<string, PoolWord[]>();
  for (const letter of candidates) {
    const group = groups.get(letter) ?? [];
    const isFarEnough = chosen.every((other) => Math.abs(ALPHABET.indexOf(other) - ALPHABET.indexOf(letter)) >= gap);
    if (!isFarEnough || chosen.length >= wordCount - sharedCount) continue;
    const pair = shared.size < sharedCount ? pickSharedPair(group, random) : null;
    if (pair !== null) shared.set(letter, pair);
    chosen.push(letter);
  }
  if (chosen.length < wordCount - sharedCount || shared.size < sharedCount) return null;
  return chosen.flatMap((letter) => shared.get(letter) ?? [pickOne(groups.get(letter) ?? [], random)]);
}

/** Words for one exercise following the plan. Relaxes the plan step by step (bounded), throws when the lists are too small. */
export function selectWords(pool: readonly PoolWord[], wordCount: number, plan: SelectionPlan, random: RandomSource): PoolWord[] {
  const groups = groupByFirstLetter(pool);
  for (let relaxation = 0; relaxation <= ALPHABET.length; relaxation++) {
    const gap = Math.max(1, plan.minimumGap - relaxation);
    const window = plan.window === null ? ALPHABET.length : plan.window + relaxation;
    for (let attempt = 0; attempt < ATTEMPTS_PER_RELAXATION; attempt++) {
      const words = tryOnce(groups, wordCount, gap, window, plan.sharedLetterCount, random);
      if (words !== null) return words;
    }
  }
  throw new Error(readText("motsOrdreAlphabetique.errorTooFewWords", { count: wordCount }));
}
