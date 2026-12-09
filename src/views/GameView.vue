<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import CourageStar from "../components/CourageStar.vue";
import FailureTip from "../components/FailureTip.vue";
import ShakeArea from "../components/ShakeArea.vue";
import GameBilan from "../components/GameBilan.vue";
import GameFrame from "../components/GameFrame.vue";
import GameMessage from "../components/GameMessage.vue";
import GameStopwatch from "../components/GameStopwatch.vue";
import { findGame } from "../games/gameRegistry";
import { isSubjectCode, readText } from "../helpers/readText";
import { useExerciseTimerStore } from "../stores/exerciseTimerStore";
import { useFailureReactionStore } from "../stores/failureReactionStore";
import { useGameEngineStore } from "../stores/gameEngineStore";
import { useSubjectGamesStore } from "../stores/subjectGamesStore";
import type { GameAnswerEvent } from "../types/game";

const CODE_SEPARATOR = ".";
const FALLBACK_SUBJECT = "nombres";
const MAXIMUM_REACTION_LEVEL = 3;
const SHAKE_DURATION_MS = 500;

const props = defineProps<{ code: string }>();
const router = useRouter();
const engine = useGameEngineStore();
const subjectGamesStore = useSubjectGamesStore();
const timerStore = useExerciseTimerStore();
const failureStore = useFailureReactionStore();
const isBusy = ref(false);
const isShaking = ref(false);

const game = computed(() => findGame(props.code));
const subjectCode = computed(() => props.code.split(CODE_SEPARATOR)[0] ?? "");
const subject = computed(() => (isSubjectCode(subjectCode.value) ? subjectCode.value : null));
const gameName = computed(() => engine.series?.game_name ?? "");
const gameCrowns = computed(() => engine.finishedSeries?.crown_count ?? engine.series?.crown_count ?? 0);
const crownTotal = computed(() => subjectGamesStore.subjectGames?.crown_total ?? 0);
const starTotal = computed(() => subjectGamesStore.subjectGames?.star_total ?? 0);

function startSeries(): void {
  if (game.value !== null && subject.value !== null) engine.start(game.value);
}

function backToSubject(): void {
  router.push({ name: "subject", params: { subject: subject.value ?? FALLBACK_SUBJECT } });
}

async function replayGame(): Promise<void> {
  if (await subjectGamesStore.replay(props.code)) startSeries();
}

async function handleAnswer(event: GameAnswerEvent): Promise<void> {
  if (isBusy.value) return;
  isBusy.value = true;
  try {
    if ((await engine.submitAnswer(event)) !== "retry") await engine.goToNextExercise();
  } finally {
    isBusy.value = false;
  }
}

/** A game that judges inside one exercise (memory) reports its wrong tries; the reaction is for levels 1 to 3 only. */
function handleGameMistake(tip: string): void {
  if (engine.level <= MAXIMUM_REACTION_LEVEL) void failureStore.reactToMistake(tip);
}

function leaveGame(): void {
  engine.leave();
  failureStore.resetExercise();
}

// The header shows a courage star at once (the backend total is already saved).
watch(() => failureStore.courageStarCount, (count, before) => { if (count > before) subjectGamesStore.addStar(); });

watch(() => failureStore.shakeCount, () => {
  isShaking.value = true;
  window.setTimeout(() => { isShaking.value = false; }, SHAKE_DURATION_MS);
});

onBeforeUnmount(leaveGame);
watch(() => props.code, startSeries, { immediate: true });
watch(subject, (value) => { if (value !== null) subjectGamesStore.load(value); }, { immediate: true });
</script>

<template>
  <div id="game-view">
    <GameMessage v-if="game === null || subject === null" :message="readText('gameView.notFound')" tone="info" :show-retry="false" @back="backToSubject" />
    <GameMessage v-else-if="engine.errorMessage !== null" :message="engine.errorMessage" tone="error" :show-retry="false" @back="backToSubject" />
    <GameFrame
      v-else
      :subject="subject"
      :game-name="gameName"
      :level="engine.level"
      :dot-states="engine.exerciseDots"
      :crown-total="crownTotal"
      :star-total="starTotal"
      :game-crowns="gameCrowns"
      :current-exercise="engine.exerciseNumber"
      :success-count="engine.successCount"
    >
      <v-alert v-if="subjectGamesStore.replayError !== null" id="game-replay-error" type="error" variant="tonal">{{ readText("subjectView.replayError") }} {{ subjectGamesStore.replayError }}</v-alert>
      <v-progress-circular v-if="engine.isLoading || engine.series === null" id="game-loading" indeterminate color="primary" size="64" />
      <GameBilan
        v-else-if="engine.finishedSeries !== null"
        :rows="engine.bilanRows"
        :success-count="engine.finishedSeries.success_count"
        :passed="engine.finishedSeries.passed"
        :next-level="engine.finishedSeries.niveau"
        :finished="engine.finishedSeries.termine"
        @next="startSeries"
        :replay-busy="subjectGamesStore.isReplaying"
        :star-count="failureStore.courageStarCount"
        :crown-count="engine.finishedSeries.crown_count"
        @retry="startSeries"
        @replay="replayGame"
        @back="backToSubject"
      />
      <template v-else-if="engine.currentExercise !== null">
        <GameStopwatch v-if="timerStore.isRunning" />
        <ShakeArea :active="isShaking">
          <component
            :is="game.component"
            :exercise="engine.currentExercise"
            :level="engine.level"
            :aids="engine.difficulty?.aids ?? engine.series.help"
            :correction-mode="engine.correctionMode"
            :is-hint-unlocked="engine.isHintUnlocked"
            @answer="handleAnswer"
            @mistake="handleGameMistake"
          />
        </ShakeArea>
        <FailureTip :tip="failureStore.currentTip ?? ''" />
        <CourageStar :visible="failureStore.isStarVisible" />
      </template>
    </GameFrame>
  </div>
</template>
