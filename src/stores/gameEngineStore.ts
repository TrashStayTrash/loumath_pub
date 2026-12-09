import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { finishGameSeries, recordExercise, startGameSeries } from "../api/gameSeries";
import { addCourageStar } from "../api/courageStars";
import { allowsRetry, type AnswerOutcome } from "../helpers/answerOutcome";
import { correctionModeForLevel } from "../helpers/correctionModeByLevel";
import { computeCrownDifficulty } from "../helpers/crownDifficulty";
import { describeError } from "../helpers/describeError";
import { buildExerciseDots } from "../helpers/exerciseDots";
import { buildExerciseRecord } from "../helpers/exerciseRecordPayload";
import { loadWordSettings, type WordSettings } from "../helpers/loadWordSettings";
import { mistakeTip } from "../helpers/mistakeTip";
import type { GameAnswerEvent, GameDefinition, GameLevel } from "../types/game";
import type { GameBilanRow } from "../types/gameBilan";
import type { FinishedGameSeries, StartedGameSeries } from "../types/gameSeries";
import { useExerciseDrawStore } from "./exerciseDrawStore";
import { useExerciseTimerStore } from "./exerciseTimerStore";
import { useFailureReactionStore } from "./failureReactionStore";
import { useStudentStore } from "./studentStore";

export const EXERCISES_PER_SERIES = 10;

export const useGameEngineStore = defineStore("gameEngine", () => {
  const studentStore = useStudentStore();
  const timerStore = useExerciseTimerStore();
  const drawStore = useExerciseDrawStore();
  const failureStore = useFailureReactionStore();
  const series = ref<StartedGameSeries | null>(null);
  const bilanRows = ref<GameBilanRow[]>([]);
  const finishedSeries = ref<FinishedGameSeries | null>(null);
  const wordSettings = ref<WordSettings>({
    wordListYears: [], wordsPerLevel: [], englishThemes: [], cardsMode: "selon_niveau", lettersUsed: "alphabet_complet", lettersCase: "majuscules",
  });
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);

  let game: GameDefinition | null = null;
  let gameCode = "";
  const currentExercise = computed(() => drawStore.currentExercise);
  const level = computed(() => (series.value?.niveau ?? 1) as GameLevel);
  const exerciseNumber = computed(() => Math.min(bilanRows.value.length + 1, EXERCISES_PER_SERIES));
  const successCount = computed(() => bilanRows.value.filter((row) => row.succeeded).length);
  const correctionMode = computed(() => correctionModeForLevel(level.value, game?.supportedCorrectionModes ?? []));
  const exerciseDots = computed(() => buildExerciseDots(bilanRows.value, EXERCISES_PER_SERIES, finishedSeries.value !== null));

  const difficulty = computed(() => {
    const started = series.value;
    if (started === null) return null;
    return computeCrownDifficulty(level.value, started.crown_count, started.number_levels, started.help);
  });

  function drawExercise(): void {
    const current = difficulty.value;
    if (game === null || current === null) return;
    failureStore.resetExercise();
    drawStore.draw(game, { level: level.value, ...wordSettings.value, ...current });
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
    failureStore.resetSeries();
    drawStore.reset(null);
    bilanRows.value = [];
    finishedSeries.value = null;
    errorMessage.value = null;
    if (studentId === null) return;
    isLoading.value = true;
    try {
      series.value = await startGameSeries(studentId, gameCode);
      wordSettings.value = await loadWordSettings(studentId);
      drawStore.reset(series.value.last_enonce);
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
    drawStore.clearExercise();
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
    if (failureStore.courageStarCount > starsBefore && studentId !== null) {
      // A star that cannot be saved must never interrupt the game: the total just misses one.
      addCourageStar(studentId, gameCode).catch(() => undefined);
    }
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

  /** Hint unlocked after two mistakes on the exercise, when the aid is on. */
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
