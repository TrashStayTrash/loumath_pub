import type { GeneratedExercise } from "../../types/game";

export interface MemoireCardData {
  pairIndex: number;
  text: string;
}

/** Cards of the statement, in display order. Throws when the statement is not a deck. */
export function readDeck(exercise: GeneratedExercise): MemoireCardData[] {
  const { deckPairs, deckTexts } = exercise.statement;
  if (!Array.isArray(deckPairs) || !Array.isArray(deckTexts) || deckPairs.length !== deckTexts.length) {
    throw new Error("L’exercice de mémoire des calculs n’a pas de cartes valides.");
  }
  return deckPairs.map((pairIndex, position) => ({ pairIndex: Number(pairIndex), text: String(deckTexts[position]) }));
}

export type RandomSource = () => number;

const MAX_RESHUFFLES = 20;

/** Returns a shuffled copy; the given list is never changed. */
export function shuffle<T>(items: T[], random: RandomSource = Math.random): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function isSameOrder(first: MemoireCardData[], second: MemoireCardData[]): boolean {
  return first.every((card, position) => card.text === second[position].text);
}

/** New order of the same cards, different from the current one when possible. */
export function reshuffleDeck(cards: MemoireCardData[], random: RandomSource = Math.random): MemoireCardData[] {
  let shuffled = shuffle(cards, random);
  for (let attempt = 0; attempt < MAX_RESHUFFLES && isSameOrder(cards, shuffled); attempt += 1) {
    shuffled = shuffle(cards, random);
  }
  return shuffled;
}
