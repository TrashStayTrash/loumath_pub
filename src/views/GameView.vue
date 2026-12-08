<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import GameBilan from "../components/GameBilan.vue";
import GameFrame from "../components/GameFrame.vue";
import GameMessage from "../components/GameMessage.vue";
import GameStopwatch from "../components/GameStopwatch.vue";
import { findGame } from "../games/gameRegistry";
import { isSubjectCode, readText } from "../helpers/readText";
import { useExerciseTimerStore } from "../stores/exerciseTimerStore";
import { useGameEngineStore } from "../stores/gameEngineStore";
import { useSubjectGamesStore } from "../stores/subjectGamesStore";
import type { GameAnswerEvent } from "../types/game";

const CODE_SEPARATOR = ".";
const FALLBACK_SUBJECT = "nombres";

const props = defineProps<{ code: string }>();
const router = useRouter();
const engine = useGameEngineStore();
const subjectGamesStore = useSubjectGamesStore();
const timerStore = useExerciseTimerStore();
const isBusy = ref(false);

const game = computed(() => findGame(props.code));
const subjectCode = computed(() => props.code.split(CODE_SEPARATOR)[0] ?? "");
const subject = computed(() => (isSubjectCode(subjectCode.value) ? subjectCode.value : null));
const gameName = computed(() => engine.series?.game_name ?? "");
const crownTotal = computed(() => subjectGamesStore.subjectGames?.crown_total ?? 0);

function startSeries(): void {
  if (game.value !== null && subject.value !== null) engine.start(game.value);
}

function backToSubject(): void {
  router.push({ name: "subject", params: { subject: subject.value ?? FALLBACK_SUBJECT } });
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

onBeforeUnmount(engine.leave);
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
      :current-exercise="engine.exerciseNumber"
      :success-count="engine.successCount"
    >
      <v-progress-circular v-if="engine.isLoading || engine.series === null" id="game-loading" indeterminate color="primary" size="64" />
      <GameBilan
        v-else-if="engine.finishedSeries !== null"
        :rows="engine.bilanRows"
        :success-count="engine.finishedSeries.success_count"
        :passed="engine.finishedSeries.passed"
        :next-level="engine.finishedSeries.niveau"
        :finished="engine.finishedSeries.termine"
        @next="startSeries"
        @retry="startSeries"
        @back="backToSubject"
      />
      <template v-else-if="engine.currentExercise !== null">
        <GameStopwatch v-if="timerStore.isRunning" />
        <component
          :is="game.component"
          :exercise="engine.currentExercise"
          :level="engine.level"
          :aids="engine.series.help"
          :correction-mode="engine.correctionMode"
          @answer="handleAnswer"
        />
      </template>
    </GameFrame>
  </div>
</template>
