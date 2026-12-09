import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { finishGameSeries, recordExercise, startGameSeries } from "../api/gameSeries";
import { addCourageStar } from "../api/courageStars";
import { allowsRetry, type AnswerOutcome } from "../helpers/answerOutcome";
import { correctionModeForLevel } from "../helpers/correctionModeByLevel";
import { describeError } from "../helpers/describeError";
import { buildExerciseDots } from "../helpers/exerciseDots";
import { buildExerciseRecord } from "../helpers/exerciseRecordPayload";
import { mistakeTip } from "../helpers/mistakeTip";
import type { GameAnswerEvent, GameDefinition, GameLevel } from "../types/game";
import type { GameBilanRow } from "../types/gameBilan";
import type { FinishedGameSeries, StartedGameSeries } from "../types/gameSeries";
import { useExerciseDrawStore } from "./exerciseDrawStore";
import { useExerciseTimerStore } from "./exerciseTimerStore";
import { useFailureReactionStore } from "./failureReactionStore";
import { useExerciseContextStore } from "./exerciseContextStore";
import { useStudentStore } from "./studentStore";

export const EXERCISES_PER_SERIES = 10;

export const useGameEngineStore = defineStore("gameEngine", () => {
  const studentStore = useStudentStore();
  const contextStore = useExerciseContextStore();
  const timerStore = useExerciseTimerStore();
  const drawStore = useExerciseDrawStore();
  const failureStore = useFailureReactionStore();
  const series = ref<StartedGameSeries | null>(null);
  const bilanRows = ref<GameBilanRow[]>([]);
  const finishedSeries = ref<FinishedGameSeries | null>(null);
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);

  let game: GameDefinition | null = null, gameCode = "";
  const currentExercise = computed(() => drawStore.currentExercise);
  const level = computed(() => (series.value?.niveau ?? 1) as GameLevel);
  const exerciseNumber = computed(() => Math.min(bilanRows.value.length + 1, EXERCISES_PER_SERIES));
  const successCount = computed(() => bilanRows.value.filter((row) => row.succeeded).length);
  const correctionMode = computed(() => correctionModeForLevel(level.value, game?.supportedCorrectionModes ?? []));
  const exerciseDots = computed(() => buildExerciseDots(bilanRows.value, EXERCISES_PER_SERIES, finishedSeries.value !== null));

  const difficulty = computed(() => contextStore.difficulty);

  function drawExercise(): void {
    const input = contextStore.buildDrawInput(level.value);
    if (game === null || input === null) return;
    failureStore.resetExercise();
    drawStore.draw(game, input);
    startTimer();
  }

  const reportError = (message: string): void => { errorMessage.value = message; };
  const cancelTimer = () => timerStore.cancelGuarded(reportError);
  const leave = () => timerStore.leave(reportError); // leaving the page: stops the backend timer and listeners

  function startTimer(): void {
    const studentId = studentStore.activeStudentId;
    if (studentId !== null) void timerStore.startGuarded(studentId, gameCode, timeOut, reportError);
  }

  /** Starts a new series of 10 exercises. Sets errorMessage (backend French text) when refused. */
  async function start(selectedGame: GameDefinition): Promise<void> {
    const studentId = studentStore.activeStudentId;
    game = selectedGame;
    gameCode = selectedGame.code;
    series.value = null; contextStore.setSeries(null);
    failureStore.resetSeries();
    drawStore.reset(null);
    bilanRows.value = [];
    finishedSeries.value = null;
    errorMessage.value = null;
    if (studentId === null) return;
    isLoading.value = true;
    try {
      series.value = await startGameSeries(studentId, gameCode);
      contextStore.setSeries(series.value);
      await contextStore.load(studentId, studentStore.activeStudent?.annee_etude ?? null);
      drawStore.reset(series.value.last_enonce);
      drawExercise();
    } catch (error) {
      errorMessage.value = describeError(error);
    } finally {
      isLoading.value = false;
    }
  }

  async function recordCurrent(succeeded: boolean, givenAnswer: string | null): Promise<void> {
    const studentId = studentStore.activeStudentId;
    const started = series.value;
    const exercise = currentExercise.value;
    if (studentId === null || started === null || exercise === null) return;
    try {
      await recordExercise(studentId, buildExerciseRecord(
        gameCode, started, exercise, bilanRows.value.length + 1, succeeded,
        drawStore.firstWrongAnswer ?? givenAnswer, Date.now() - drawStore.exerciseStartedAt,
      ));
      bilanRows.value.push({
        exerciseNumber: bilanRows.value.length + 1, succeeded, rightAnswer: exercise.rightAnswer, explanation: exercise.explanation,
      });
    } catch (error) {
      errorMessage.value = describeError(error);
    }
  }

  /** A retry after a mistake earns a courage star: shown now and added to the student's total. */
  function rewardRetry(): void {
    const starsBefore = failureStore.courageStarCount;
    failureStore.rewardRetryIfPending();
    const studentId = studentStore.activeStudentId;
    // A star that cannot be saved must never interrupt the game: the total just misses one.
    if (failureStore.courageStarCount > starsBefore && studentId !== null) addCourageStar(studentId, gameCode).catch(() => undefined);
  }

  /** Handles a game answer. Succeeded only without any earlier error. A mistake with retry triggers the gentle reaction. */
  async function submitAnswer(event: GameAnswerEvent): Promise<AnswerOutcome> {
    rewardRetry();
    if (event.isRight) {
      await cancelTimer();
      await recordCurrent(drawStore.firstWrongAnswer === null, null);
      return "right";
    }
    if (allowsRetry(correctionMode.value)) {
      drawStore.firstWrongAnswer ??= event.givenAnswer;
      failureStore.reactToMistake(mistakeTip(game, currentExercise.value, event.givenAnswer));
      return "retry";
    }
    await cancelTimer();
    await recordCurrent(false, event.givenAnswer);
    return "final_wrong";
  }

  /** Backend timer expired: counts as missed, no given answer. */
  async function timeOut(): Promise<void> {
    if (currentExercise.value === null) return;
    await recordCurrent(false, null);
    await goToNextExercise();
  }

  /** Draws the next exercise, or finishes the series after the tenth. */
  async function goToNextExercise(): Promise<void> {
    const studentId = studentStore.activeStudentId;
    const started = series.value;
    if (studentId === null || started === null || errorMessage.value !== null) return;
    if (bilanRows.value.length < EXERCISES_PER_SERIES) return drawExercise();
    await cancelTimer();
    try {
      const { partie_no: partieNo, niveau, serie_no: serieNo } = started;
      finishedSeries.value = await finishGameSeries({ studentId, gameCode, partieNo, niveau, serieNo });
      drawStore.clearExercise();
    } catch (error) {
      errorMessage.value = describeError(error);
    }
  }

  // Hint unlocked after two mistakes on the exercise, when the aid is on.
  const isHintUnlocked = computed(() => {
    const aids = difficulty.value?.aids ?? series.value?.help;
    return (aids?.hint_after_errors ?? false) && failureStore.mistakeCount >= 2;
  });

  return {
    isHintUnlocked, series, currentExercise, bilanRows, finishedSeries, isLoading, errorMessage,
    level, difficulty, exerciseNumber, successCount, correctionMode, exerciseDots,
    start, submitAnswer, goToNextExercise, leave,
  };
});
