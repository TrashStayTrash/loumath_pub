import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type {
  ExerciseTimerExpired,
  ExerciseTimerTick,
  StartedExerciseTimer,
} from "../types/exerciseTimer";

const EXERCISE_TIMER_TICK_EVENT = "exercise-timer-tick";
const EXERCISE_TIMER_EXPIRED_EVENT = "exercise-timer-expired";

/** The backend decides if a limit applies. Rejects with its French message (unknown student or game). */
export function startExerciseTimer(studentId: number, gameCode: string): Promise<StartedExerciseTimer> {
  return invoke("start_exercise_timer", { studentId, gameCode });
}

export function cancelExerciseTimer(): Promise<void> {
  return invoke("cancel_exercise_timer");
}

export function listenExerciseTimerTick(
  handler: (payload: ExerciseTimerTick) => void,
): Promise<UnlistenFn> {
  return listen<ExerciseTimerTick>(EXERCISE_TIMER_TICK_EVENT, (event) => handler(event.payload));
}

export function listenExerciseTimerExpired(
  handler: (payload: ExerciseTimerExpired) => void,
): Promise<UnlistenFn> {
  return listen<ExerciseTimerExpired>(EXERCISE_TIMER_EXPIRED_EVENT, (event) => handler(event.payload));
}
