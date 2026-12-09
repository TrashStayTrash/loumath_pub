import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { buildNumberLinePlan } from "./numberLinePlan";
import type { RandomSource } from "../../helpers/shuffle";

/** The target is a snap position that is not already written on the line. */
function targetCandidates(maximum: number, tickStep: number, labels: number[]): number[] {
  const candidates: number[] = [];
  for (let value = tickStep; value < maximum; value += tickStep) {
    if (!labels.includes(value)) candidates.push(value);
  }
  return candidates;
}

export function generateDroiteNumeriqueExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { maximum, tickStep, labels } = buildNumberLinePlan(context.effectiveLevel, context.extraSteps);
  const candidates = targetCandidates(maximum, tickStep, labels);
  if (candidates.length === 0) throw new Error("La droite numérique n’a aucune place libre pour le nombre à placer.");
  const target = candidates[Math.floor(random() * candidates.length)];
  const lowerMark = Math.max(...labels.filter((label) => label < target));
  const upperMark = Math.min(...labels.filter((label) => label > target));
  return {
    statement: { target, maximum, tickStep, labels },
    rightAnswer: String(target),
    explanation: readText("droiteNumerique.explanation", { target, lowerMark, upperMark }),
  };
}
