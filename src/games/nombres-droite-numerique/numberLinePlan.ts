import type { GameLevel } from "../../types/game";

/** Shape of one number line: where the snap positions are and which numbers are written. */
export interface NumberLinePlan {
  maximum: number;
  tickStep: number;
  labels: number[];
}

interface LevelPlan {
  baseMaximum: number;
  tickStep: number;
  /** Written marks: a step between marks, or null for the first, middle and last (level 4) or first and last (level 5). */
  labelStep: number | null;
  includeMiddleLabel: boolean;
}

/** Plan of app-informations.md: 0-10 marks at 2; 0-20 marks at 5; 0-50 jumps of 5; 0-100 marks 0, 50, 100; 0-100 marks 0 and 100. */
const LEVEL_PLANS: Record<GameLevel, LevelPlan> = {
  1: { baseMaximum: 10, tickStep: 1, labelStep: 2, includeMiddleLabel: false },
  2: { baseMaximum: 20, tickStep: 1, labelStep: 5, includeMiddleLabel: false },
  3: { baseMaximum: 50, tickStep: 5, labelStep: 10, includeMiddleLabel: false },
  4: { baseMaximum: 100, tickStep: 5, labelStep: null, includeMiddleLabel: true },
  5: { baseMaximum: 100, tickStep: 5, labelStep: null, includeMiddleLabel: false },
};

/** Past level 5 the line keeps its shape and every number grows by (1 + extraSteps): the snap count stays the same. */
export function buildNumberLinePlan(effectiveLevel: GameLevel, extraSteps: number): NumberLinePlan {
  const levelPlan = LEVEL_PLANS[effectiveLevel];
  const scale = 1 + extraSteps;
  const maximum = levelPlan.baseMaximum * scale;
  const labels: number[] = [];
  if (levelPlan.labelStep === null) {
    labels.push(0);
    if (levelPlan.includeMiddleLabel) labels.push(maximum / 2);
    labels.push(maximum);
  } else {
    const labelStep = levelPlan.labelStep * scale;
    for (let value = 0; value <= maximum; value += labelStep) labels.push(value);
  }
  return { maximum, tickStep: levelPlan.tickStep * scale, labels };
}
