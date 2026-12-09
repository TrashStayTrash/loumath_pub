import type { GameLevel } from "../../types/game";

export type SequenceDirection = "forward" | "backward";

export interface SuitesLevelPlan {
  steps: number[];
  gapCount: number;
  length: number;
  directions: SequenceDirection[];
}

/** Plan of app-informations.md: jumps of 1 (1 gap); 2; 5 or 10 (2 gaps); backwards 1, 2, 5, 10; 3, 4 or 25 both ways, 6 numbers. */
export const SUITES_LEVEL_PLANS: Record<GameLevel, SuitesLevelPlan> = {
  1: { steps: [1], gapCount: 1, length: 5, directions: ["forward"] },
  2: { steps: [2], gapCount: 1, length: 5, directions: ["forward"] },
  3: { steps: [5, 10], gapCount: 2, length: 5, directions: ["forward"] },
  4: { steps: [1, 2, 5, 10], gapCount: 1, length: 5, directions: ["backward"] },
  5: { steps: [3, 4, 25], gapCount: 2, length: 6, directions: ["forward", "backward"] },
};
