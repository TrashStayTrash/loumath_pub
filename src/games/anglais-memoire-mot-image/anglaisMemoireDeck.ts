import { englishWords } from "../../data/english/englishWords";
import type { EnglishWord } from "../../data/english/englishTypes";
import type { GeneratedExercise } from "../../types/game";

export type AnglaisMemoireWordMode = "shown" | "spoken" | "heard";

export interface AnglaisMemoireCardData {
  pairIndex: number;
  kind: "word" | "image";
  entry: EnglishWord;
}

export function findEnglishWord(word: string): EnglishWord {
  const entry = englishWords.find((candidate) => candidate.word === word);
  if (entry === undefined) throw new Error(`Mot anglais inconnu : ${word}`);
  return entry;
}

/** Cards of the statement, in display order. Throws when the statement is not a valid deck. */
export function readAnglaisMemoireDeck(exercise: GeneratedExercise): AnglaisMemoireCardData[] {
  const { deckPairs, deckKinds, deckWords } = exercise.statement;
  const isValid = Array.isArray(deckPairs) && Array.isArray(deckKinds) && Array.isArray(deckWords)
    && deckPairs.length === deckKinds.length && deckPairs.length === deckWords.length;
  if (!isValid) throw new Error("L’exercice de mémoire d’anglais n’a pas de cartes valides.");
  return deckPairs.map((pairIndex, position) => ({
    pairIndex: Number(pairIndex),
    kind: deckKinds[position] === "image" ? "image" : "word",
    entry: findEnglishWord(String(deckWords[position])),
  }));
}

export function readAnglaisMemoireWordMode(exercise: GeneratedExercise): AnglaisMemoireWordMode {
  const { wordMode } = exercise.statement;
  return wordMode === "spoken" || wordMode === "heard" ? wordMode : "shown";
}
