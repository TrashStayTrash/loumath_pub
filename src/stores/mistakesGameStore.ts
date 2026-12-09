import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { clearFailedExercises, listFailedExercises } from "../api/mistakes";
import { getStudentSettings } from "../api/settings";
import { describeError } from "../helpers/describeError";
import { mistakeTip } from "../helpers/mistakeTip";
import { rebuildMistakeExercise } from "../helpers/rebuildMistakeExercise";
import type { CorrectionMode, GameAnswerEvent } from "../types/game";
import type { MistakeExercise } from "../types/mistakes";
import type { HelpSettings } from "../types/settings";
import { useFailureReactionStore } from "./failureReactionStore";
import { useStudentStore } from "./studentStore";

/** Every game supports it: a wrong gesture is answered again, never recorded. */
const REPLAY_CORRECTION_MODE: CorrectionMode = "each_gesture";

/** Mini-game of the mistakes: replays failed exercises one at a time. No recording, no score, no level, no crown. */
export const useMistakesGameStore = defineStore("mistakesGame", () => {
  const studentStore = useStudentStore();
  const failureStore = useFailureReactionStore();
  const exercises = ref<MistakeExercise[]>([]);
  const position = ref(0);
  const currentSubject = ref<string | null>(null);
  const aids = ref<HelpSettings | null>(null);
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);
  /** Failed exercise count per subject code, for the subject screen button. */
  const failedCountBySubject = ref<Record<string, number>>({});
  /** French error of the last failed-count load, null when it worked. */
  const failedCountError = ref<string | null>(null);

  const currentMistake = computed(() => exercises.value[position.value] ?? null);
  const total = computed(() => exercises.value.length);
  const exerciseNumber = computed(() => Math.min(position.value + 1, total.value));
  const isFinished = computed(() => position.value >= total.value);
  const correctionMode = REPLAY_CORRECTION_MODE;
  /** Replay always allows retry, so the hint rule is the same as in the engine. */
  const isHintUnlocked = computed(() => (aids.value?.hint_after_errors ?? false) && failureStore.mistakeCount >= 2);

  async function fetchRebuilt(subject: string): Promise<MistakeExercise[]> {
    const studentId = studentStore.activeStudentId;
    if (studentId === null) return [];
    const failed = await listFailedExercises(studentId, subject);
    return failed.map(rebuildMistakeExercise).filter((item): item is MistakeExercise => item !== null);
  }

  /** Refreshes the failed count of a subject. On failure sets failedCountError and leaves the count unchanged. */
  async function loadFailedCount(subject: string): Promise<void> {
    failedCountError.value = null;
    try {
      failedCountBySubject.value = { ...failedCountBySubject.value, [subject]: (await fetchRebuilt(subject)).length };
    } catch (error) {
      failedCountError.value = describeError(error);
    }
  }

  /** Loads the failed exercises of the subject and starts at the first. Sets errorMessage (French) on failure. */
  async function start(subject: string): Promise<void> {
    failureStore.resetSeries();
    currentSubject.value = subject;
    exercises.value = [];
    position.value = 0;
    errorMessage.value = null;
    const studentId = studentStore.activeStudentId;
    if (studentId === null) return;
    isLoading.value = true;
    try {
      aids.value = (await getStudentSettings(studentId)).help;
      exercises.value = await fetchRebuilt(subject);
    } catch (error) {
      errorMessage.value = describeError(error);
    } finally {
      isLoading.value = false;
    }
  }

  /** Right: the star of a pending retry is earned, call goToNext. Wrong: gentle reaction, answer again. */
  function submitAnswer(event: GameAnswerEvent): "right" | "retry" {
    failureStore.rewardRetryIfPending();
    if (event.isRight) return "right";
    failureStore.reactToMistake(mistakeTip(currentMistake.value?.game ?? null, currentMistake.value?.exercise ?? null, event.givenAnswer));
    return "retry";
  }

  /** After the last mistake the list is cleared: the subject button hides until a new error is recorded. */
  async function finishReplay(): Promise<void> {
    const studentId = studentStore.activeStudentId;
    const subject = currentSubject.value;
    if (studentId === null || subject === null) return;
    try {
      await clearFailedExercises(studentId, subject);
      failedCountBySubject.value = { ...failedCountBySubject.value, [subject]: 0 };
    } catch (error) {
      errorMessage.value = describeError(error);
    }
  }

  function goToNext(): void {
    failureStore.resetExercise();
    position.value += 1;
    if (isFinished.value) void finishReplay();
  }

  /** Leaving the page: stops the voice. */
  function leave(): void {
    failureStore.resetExercise();
  }

  return {
    currentMistake, total, exerciseNumber, isFinished, correctionMode, isHintUnlocked, aids, isLoading, errorMessage, failedCountBySubject, failedCountError,
    loadFailedCount, start, submitAnswer, goToNext, leave,
  };
});
