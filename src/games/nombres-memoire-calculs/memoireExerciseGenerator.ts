import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { shuffle, type RandomSource } from "../../helpers/shuffle";

interface MemoirePlan {
  pairs: number;
  maximum: number;
  withSubtractions: boolean;
}

const MAX_ATTEMPTS = 500;

/** Plan row of Mémoire des calculs: pairs, biggest number, and whether subtractions appear. */
const PLAN_BY_LEVEL: Record<number, MemoirePlan> = {
  1: { pairs: 3, maximum: 10, withSubtractions: false },
  2: { pairs: 4, maximum: 20, withSubtractions: false },
  3: { pairs: 5, maximum: 20, withSubtractions: true },
  4: { pairs: 6, maximum: 50, withSubtractions: false },
  5: { pairs: 6, maximum: 100, withSubtractions: true },
};

interface Calculation {
  text: string;
  result: number;
}

function randomBetween(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function drawCalculation(maximum: number, withSubtractions: boolean, random: RandomSource): Calculation {
  if (withSubtractions && random() < 0.5) {
    const first = randomBetween(2, maximum, random);
    const second = randomBetween(1, first - 1, random);
    return { text: `${first} − ${second}`, result: first - second };
  }
  const result = randomBetween(2, maximum, random);
  const first = randomBetween(1, result - 1, random);
  return { text: `${first} + ${result - first}`, result };
}

function drawCalculations(plan: MemoirePlan, maximum: number, random: RandomSource): Calculation[] {
  const calculations: Calculation[] = [];
  for (let attempt = 0; attempt < MAX_ATTEMPTS && calculations.length < plan.pairs; attempt += 1) {
    const candidate = drawCalculation(maximum, plan.withSubtractions, random);
    const isNew = calculations.every((existing) => existing.text !== candidate.text && existing.result !== candidate.result);
    if (isNew) calculations.push(candidate);
  }
  if (calculations.length < plan.pairs) throw new Error("Impossible de tirer assez de calculs différents pour la mémoire.");
  return calculations;
}

export function generateMemoireExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const plan = PLAN_BY_LEVEL[context.effectiveLevel];
  if (plan === undefined) throw new Error(`Aucun plan de mémoire pour le niveau ${context.effectiveLevel}.`);
  const calculations = drawCalculations(plan, plan.maximum * (1 + context.extraSteps), random);
  const cards = calculations.flatMap((calculation, pairIndex) => [
    { pairIndex, text: calculation.text },
    { pairIndex, text: String(calculation.result) },
  ]);
  const deck = shuffle(cards, random);
  const pairsText = calculations.map((calculation) => `${calculation.text} = ${calculation.result}`).join(" ; ");
  return {
    statement: { pairs: plan.pairs, deckPairs: deck.map((card) => card.pairIndex), deckTexts: deck.map((card) => card.text) },
    rightAnswer: pairsText,
    explanation: readText("memoire.explain", { pairs: pairsText }),
  };
}
