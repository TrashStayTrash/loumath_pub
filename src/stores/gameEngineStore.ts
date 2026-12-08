import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { finishGameSeries, recordExercise, startGameSeries } from "../api/gameSeries";
import { correctionModeForLevel } from "../helpers/correctionModeByLevel";
import { describeError } from "../helpers/describeError";
import { buildExerciseDots } from "../helpers/exerciseDots";
import { buildExerciseRecord } from "../helpers/exerciseRecordPayload";
import { isSameAsPrevious, serializeStatement } from "../helpers/exerciseRepeatRule";
import type { CorrectionMode, GameAnswerEvent, GameDefinition, GameLevel, GeneratedExercise } from "../types/game";
import type { GameBilanRow } from "../types/gameBilan";
import type { FinishedGameSeries, StartedGameSeries } from "../types/gameSeries";
import { useExerciseTimerStore } from "./exerciseTimerStore";
import { useStudentStore } from "./studentStore";

export const EXERCISES_PER_SERIES = 10;
const MAX_DRAW_ATTEMPTS = 20;
const CORRECTION_MODES_WITH_RETRY: CorrectionMode[] = ["each_gesture", "at_choice"];

/** retry: wrong gesture, keep trying. right and final_wrong: exercise recorded, call goToNextExercise. */
export type AnswerOutcome = "right" | "retry" | "final_wrong";

export const useGameEngineStore = defineStore("gameEngine", () => {
  const studentStore = useStudentStore();
  const timerStore = useExerciseTimerStore();
  const series = ref<StartedGameSeries | null>(null);
  const currentExercise = ref<GeneratedExercise | null>(null);
  const bilanRows = ref<GameBilanRow[]>([]);
  const finishedSeries = ref<FinishedGameSeries | null>(null);
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);
  const firstWrongAnswer = ref<string | null>(null);

  let game: GameDefinition | null = null;
  let gameCode = "";
  let previousSerializedStatement: string | null = null;
  let exerciseStartedAt = 0;

  const level = computed(() => (series.value?.niveau ?? 1) as GameLevel);
  const exerciseNumber = computed(() => Math.min(bilanRows.value.length + 1, EXERCISES_PER_SERIES));
  const successCount = computed(() => bilanRows.value.filter((row) => row.succeeded).length);
  const correctionMode = computed(() => correctionModeForLevel(level.value, game?.supportedCorrectionModes ?? []));
  const exerciseDots = computed(() => buildExerciseDots(bilanRows.value, EXERCISES_PER_SERIES, finishedSeries.value !== null));

  function drawExercise(): void {
    const started = series.value;
    if (game === null || started === null) return;
    const context = { level: level.value, numberValue: started.number_limit, aids: started.help };
    let exercise = game.generateExercise(context);
    for (let attempt = 1; attempt < MAX_DRAW_ATTEMPTS && isSameAsPrevious(exercise.statement, previousSerializedStatement); attempt++) {
      exercise = game.generateExercise(context);
    }
    previousSerializedStatement = serializeStatement(exercise.statement);
    currentExercise.value = exercise;
    firstWrongAnswer.value = null;
    exerciseStartedAt = Date.now();
    startTimer();
  }

  function startTimer(): void {
    const studentId = studentStore.activeStudentId;
    if (studentId === null) return;
    void guardTimer(() => timerStore.begin(studentId, gameCode, timeOut));
  }

  async function guardTimer(action: () => Promise<void>): Promise<void> {
    try {
      await action();
    } catch (error) {
      errorMessage.value = describeError(error);
    }
  }

  const cancelTimer = () => guardTimer(timerStore.cancel);

  /** Leaving the game page: stops the backend timer and the event listeners. */
  const leave = () => guardTimer(timerStore.stop);

  /** Starts a new series of 10 exercises. Sets errorMessage (backend French text) when refused. */
  async function start(selectedGame: GameDefinition): Promise<void> {
    const studentId = studentStore.activeStudentId;
    game = selectedGame;
    gameCode = selectedGame.code;
    series.value = null;
    currentExercise.value = null;
    bilanRows.value = [];
    finishedSeries.value = null;
    errorMessage.value = null;
    if (studentId === null) return;
    isLoading.value = true;
    try {
      series.value = await startGameSeries(studentId, gameCode);
      previousSerializedStatement = series.value.last_enonce;
      drawExercise();
    } catch (error) {
      errorMessage.value = describeError(error);
    } finally {
      isLoading.value = false;
    }
  }

  async function finishSeries(studentId: number, started: StartedGameSeries): Promise<void> {
    const { partie_no: partieNo, niveau, serie_no: serieNo } = started;
    finishedSeries.value = await finishGameSeries({ studentId, gameCode, partieNo, niveau, serieNo });
    currentExercise.value = null;
  }

  async function recordCurrent(succeeded: boolean, givenAnswer: string | null): Promise<void> {
    const studentId = studentStore.activeStudentId;
    const started = series.value;
    const exercise = currentExercise.value;
    if (studentId === null || started === null || exercise === null) return;
    try {
      await recordExercise(studentId, buildExerciseRecord(
        gameCode, started, exercise, bilanRows.value.length + 1, succeeded,
        firstWrongAnswer.value ?? givenAnswer, Date.now() - exerciseStartedAt,
      ));
      bilanRows.value.push({
        exerciseNumber: bilanRows.value.length + 1, succeeded, rightAnswer: exercise.rightAnswer, explanation: exercise.explanation,
      });
    } catch (error) {
      errorMessage.value = describeError(error);
    }
  }

  /**
   * Handles a game answer. Succeeded only without any earlier error.
   * Extension point for C9 (failure reward): react here when outcome is "retry" or "final_wrong".
   */
  async function submitAnswer(event: GameAnswerEvent): Promise<AnswerOutcome> {
    if (event.isRight) {
      await cancelTimer();
      await recordCurrent(firstWrongAnswer.value === null, null);
      return "right";
    }
    if (CORRECTION_MODES_WITH_RETRY.includes(correctionMode.value)) {
      firstWrongAnswer.value ??= event.givenAnswer;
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
    if (bilanRows.value.length < EXERCISES_PER_SERIES) {
      drawExercise();
      return;
    }
    await cancelTimer();
    try {
      await finishSeries(studentId, started);
    } catch (error) {
      errorMessage.value = describeError(error);
    }
  }

  return {
    series, currentExercise, bilanRows, finishedSeries, isLoading, errorMessage, firstWrongAnswer,
    level, exerciseNumber, successCount, correctionMode, exerciseDots,
    start, submitAnswer, goToNextExercise, leave,
  };
});
