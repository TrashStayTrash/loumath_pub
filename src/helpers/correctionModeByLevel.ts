import type { CorrectionMode, GameLevel } from "../types/game";

const CORRECTION_MODE_BY_LEVEL: Record<GameLevel, CorrectionMode> = {
  1: "each_gesture",
  2: "each_gesture",
  3: "at_choice",
  4: "at_verify",
  5: "at_next_question",
};

const FALLBACK_CORRECTION_MODE: CorrectionMode = "at_verify";

/**
 * Mode wanted for the level. When the game does not support it, the closest
 * supported mode is used (Vérifier first), so the game stays playable.
 */
export function correctionModeForLevel(
  level: GameLevel,
  supportedModes: CorrectionMode[],
): CorrectionMode {
  const wantedMode = CORRECTION_MODE_BY_LEVEL[level];
  if (supportedModes.includes(wantedMode)) {
    return wantedMode;
  }
  if (supportedModes.includes(FALLBACK_CORRECTION_MODE)) {
    return FALLBACK_CORRECTION_MODE;
  }
  return supportedModes[0] ?? wantedMode;
}
