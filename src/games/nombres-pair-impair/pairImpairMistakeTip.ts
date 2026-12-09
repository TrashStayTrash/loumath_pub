import { readText } from "../../helpers/readText";
import type { GeneratedExercise } from "../../types/game";
import { listNumbers, parityOf } from "./pairImpairExerciseGenerator";

/**
 * Tip after a wrong placement. The answer is "card:basket" (for example "7:even"), sent by PairImpairGame.
 * Null for any other answer, so the engine falls back to the plain explanation.
 */
export function explainPairImpairMistake(exercise: GeneratedExercise, givenAnswer: string): string | null {
  const [cardText, basket] = givenAnswer.split(":");
  const card = Number(cardText);
  if (cardText === "" || !Number.isInteger(card) || (basket !== "even" && basket !== "odd")) return null;
  if (parityOf(card) === basket) return null;
  const cards = exercise.statement.cards;
  if (!Array.isArray(cards)) return null;
  const numbers = cards.filter((value): value is number => typeof value === "number");
  const wanted = parityOf(card) === "odd" ? "even" : "odd";
  const list = listNumbers(numbers.filter((value) => parityOf(value) === wanted));
  return parityOf(card) === "even"
    ? readText("pairImpair.mistakeEven", { number: card, odds: list })
    : readText("pairImpair.mistakeOdd", { number: card, evens: list });
}
