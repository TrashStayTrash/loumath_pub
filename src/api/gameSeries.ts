import { invoke } from "@tauri-apps/api/core";
import type {
  FinishedGameSeries,
  FinishGameSeriesRequest,
  RecordedExercise,
  StartedGameSeries,
} from "../types/gameSeries";

/** Rejects with the French message of the backend (unknown, disabled or finished game). */
export function startGameSeries(studentId: number, gameCode: string): Promise<StartedGameSeries> {
  return invoke("start_game_series", { studentId, gameCode });
}

/** Only for a finished game: partie_no + 1, level 1, crowns kept. Rejects with the French message of the backend. */
export function restartGameSeries(studentId: number, gameCode: string): Promise<void> {
  return invoke("restart_game_series", { studentId, gameCode });
}

/** Rejects with the French message of the backend. */
export function recordExercise(studentId: number, exercise: RecordedExercise): Promise<void> {
  return invoke("record_exercise", { studentId, exercise });
}

/** Rejects with the French message of the backend. */
export function finishGameSeries(request: FinishGameSeriesRequest): Promise<FinishedGameSeries> {
  return invoke("finish_game_series", { ...request });
}
