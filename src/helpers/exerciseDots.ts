import type { GameBilanRow } from "../types/gameBilan";
import type { ExerciseDotState } from "../types/gameFrame";

/** One dot per exercise of the series: succeeded, missed, the current one, or still to come. */
export function buildExerciseDots(rows: GameBilanRow[], exerciseCount: number, isSeriesFinished: boolean): ExerciseDotState[] {
  return Array.from({ length: exerciseCount }, (_, index) => {
    const row = rows[index];
    if (row) return row.succeeded ? "succeeded" : "missed";
    return !isSeriesFinished && index === rows.length ? "current" : "to_come";
  });
}
