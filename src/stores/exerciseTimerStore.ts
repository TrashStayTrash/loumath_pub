import type { UnlistenFn } from "@tauri-apps/api/event";
import { defineStore } from "pinia";
import { computed, ref } from "vue";
import {
  cancelExerciseTimer,
  listenExerciseTimerExpired,
  listenExerciseTimerTick,
  startExerciseTimer,
} from "../api/exerciseTimer";

/** Mirrors the backend timer of the current exercise. Only stores what the backend sends, runs no clock. */
export const useExerciseTimerStore = defineStore("exerciseTimer", () => {
  const timerId = ref<number | null>(null);
  const limitSeconds = ref<number | null>(null);
  const elapsedSeconds = ref(0);
  const remainingSeconds = ref(0);
  const isRunning = computed(() => timerId.value !== null);

  let unlisteners: UnlistenFn[] = [];
  let onExpired: (() => void) | null = null;
  let requestCount = 0;

  function reset(): void {
    timerId.value = null;
    limitSeconds.value = null;
    elapsedSeconds.value = 0;
    remainingSeconds.value = 0;
  }

  async function listenToEvents(): Promise<void> {
    if (unlisteners.length > 0) return;
    unlisteners = await Promise.all([
      listenExerciseTimerTick((tick) => {
        if (tick.timer_id !== timerId.value) return;
        elapsedSeconds.value = tick.elapsed_seconds;
        remainingSeconds.value = tick.remaining_seconds;
      }),
      listenExerciseTimerExpired((expired) => {
        if (expired.timer_id !== timerId.value) return;
        reset();
        onExpired?.();
      }),
    ]);
  }

  /** Asks the backend for a timer for the new exercise; it decides if a limit applies. Rejects with its message. */
  async function begin(studentId: number, gameCode: string, handleExpired: () => void): Promise<void> {
    const request = ++requestCount;
    onExpired = handleExpired;
    reset();
    await listenToEvents();
    const started = await startExerciseTimer(studentId, gameCode);
    if (request !== requestCount) {
      if (started.running) await cancelExerciseTimer();
      return;
    }
    if (!started.running) return;
    timerId.value = started.timer_id;
    limitSeconds.value = started.limit_seconds;
    remainingSeconds.value = started.limit_seconds ?? 0;
  }

  /** Stops the backend timer (answer, next exercise). Later events of that timer are ignored. */
  async function cancel(): Promise<void> {
    requestCount++;
    const wasRunning = isRunning.value;
    reset();
    if (wasRunning) await cancelExerciseTimer();
  }

  /** Leaving the game page: cancels the timer and stops listening to the events. */
  async function stop(): Promise<void> {
    onExpired = null;
    unlisteners.forEach((unlisten) => unlisten());
    unlisteners = [];
    await cancel();
  }

  return { limitSeconds, elapsedSeconds, remainingSeconds, isRunning, begin, cancel, stop };
});
