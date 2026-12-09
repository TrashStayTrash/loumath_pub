import type { CorrectionMode } from "../types/game";

/** retry: wrong gesture, keep trying. right and final_wrong: exercise recorded, call goToNextExercise. */
export type AnswerOutcome = "right" | "retry" | "final_wrong";

const CORRECTION_MODES_WITH_RETRY: CorrectionMode[] = ["each_gesture", "at_choice"];

/** True when a wrong gesture lets the student try again in this correction mode. */
export function allowsRetry(mode: CorrectionMode): boolean {
  return CORRECTION_MODES_WITH_RETRY.includes(mode);
}
