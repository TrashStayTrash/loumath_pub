import type { GameLevel } from "../types/game";
import type { HelpSettings } from "../types/settings";

/**
 * The single difficulty rule of the games (level and crowns of the game).
 *
 * | Rule                  | Value                                                         |
 * |-----------------------|---------------------------------------------------------------|
 * | Effective level       | min(5, level + crownCount): the plan traits (layouts, aids)   |
 * | Extra steps           | max(0, level + crownCount - 5): steps past the hardest level  |
 * | N, up to level 5      | numberLevels[effective level - 1] (5 values of the settings)  |
 * | N, past level 5       | numberLevels[4] x (1 + extra steps), no cap                   |
 * | Compter largest count | 60 + 20 x extra steps at effective level 5 (set in the game)  |
 * | Dots (count_dots)     | kept only while the effective level is 1                      |
 * | Other aids            | unchanged                                                     |
 * | Displayed level       | the real level 1 to 5 (names and progression do not change)   |
 *
 * 0 crowns: effective level = level and no extra step. With 1 crown, level 1 plays like level 2.
 * Plan traits stop at level 5; only the numbers keep growing, by whole steps.
 */
export const HARDEST_LEVEL: GameLevel = 5;
const EASIEST_LEVEL_WITH_DOTS: GameLevel = 1;

export interface CrownDifficulty {
  crownCount: number;
  effectiveLevel: GameLevel;
  extraSteps: number;
  numberValue: number;
  aids: HelpSettings;
}

export function computeCrownDifficulty(
  level: GameLevel,
  crownCount: number,
  numberLevels: number[],
  help: HelpSettings,
): CrownDifficulty {
  const rawLevel = level + Math.max(0, crownCount);
  const effectiveLevel = Math.min(HARDEST_LEVEL, rawLevel) as GameLevel;
  const extraSteps = Math.max(0, rawLevel - HARDEST_LEVEL);
  const baseValue = numberLevels[effectiveLevel - 1];
  if (baseValue === undefined) {
    throw new Error(`Valeur de N manquante pour le niveau ${effectiveLevel}.`);
  }
  const numberValue = baseValue * (1 + extraSteps);
  const countDots = help.count_dots && effectiveLevel === EASIEST_LEVEL_WITH_DOTS;
  return { crownCount, effectiveLevel, extraSteps, numberValue, aids: { ...help, count_dots: countDots } };
}
