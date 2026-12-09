import { shuffle, type RandomSource } from "../../helpers/shuffle";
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

const MAX_RESHUFFLES = 20;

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
