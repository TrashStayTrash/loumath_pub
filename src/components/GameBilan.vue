<script setup lang="ts">
import { computed, onMounted } from "vue";
import { playLevelPassedSound } from "../helpers/gameSounds";
import { readText } from "../helpers/readText";
import CrownCelebration from "./CrownCelebration.vue";
import type { GameBilanRow } from "../types/gameBilan";

const props = defineProps<{
  rows: GameBilanRow[];
  successCount: number;
  passed: boolean;
  nextLevel: number;
  finished: boolean;
  replayBusy: boolean;
  starCount: number;
  crownCount: number;
}>();

/** A crown is earned exactly when the series just finished passed level 5 (the backend inserts it then). */
const crownEarned = computed(() => props.passed && props.finished);

/** Passing a level (not the last one) plays the cowboy yeehaw; the last one plays the crown fanfare instead. */
onMounted(() => {
  if (props.passed && !props.finished) playLevelPassedSound();
});

const emit = defineEmits<{ next: []; retry: []; replay: []; back: [] }>();

const message = computed(() => {
  if (props.passed && props.finished) return readText("bilan.finished", { success: props.successCount });
  if (props.passed) return readText("bilan.passed", { success: props.successCount, level: props.nextLevel });
  return readText("bilan.retry", { success: props.successCount });
});
</script>

<template>
  <section id="game-bilan" class="bilan">
    <h2 id="game-bilan-title" class="bilan-title">{{ readText("bilan.title") }}</h2>
    <CrownCelebration v-if="crownEarned" :crown-count="crownCount" />
    <p id="game-bilan-message" class="bilan-message">{{ message }}</p>
    <v-chip v-if="starCount > 0" id="game-bilan-stars" color="warning" size="large" prepend-icon="mdi-star">{{ readText("failure.star.count", { count: starCount }) }}</v-chip>
    <v-list id="game-bilan-rows" class="bilan-rows" lines="two">
      <v-list-item v-for="row in rows" :key="row.exerciseNumber" :title="readText('bilan.rowLabel', { number: row.exerciseNumber })" :subtitle="row.succeeded ? undefined : row.explanation">
        <template #prepend>
          <v-icon :color="row.succeeded ? 'success' : 'warning'" :icon="row.succeeded ? 'mdi-check-circle' : 'mdi-lightbulb-on'" size="32" />
        </template>
        <template #append>
          <strong>{{ row.succeeded ? readText("bilan.rowRight") : readText("bilan.rowRightAnswer", { answer: row.rightAnswer }) }}</strong>
        </template>
      </v-list-item>
    </v-list>
    <div class="bilan-actions">
      <v-btn v-if="passed && !finished" id="game-bilan-next" color="primary" size="x-large" rounded="pill" @click="emit('next')">{{ readText("bilan.nextLevel") }}</v-btn>
      <v-btn v-if="!passed" id="game-bilan-retry" color="primary" size="x-large" rounded="pill" @click="emit('retry')">{{ readText("bilan.retryLevel") }}</v-btn>
      <v-btn v-if="passed && finished" id="game-bilan-replay" color="primary" size="x-large" rounded="pill" :loading="replayBusy" @click="emit('replay')">{{ readText("bilan.replay") }}</v-btn>
      <v-btn id="game-bilan-back" variant="tonal" size="x-large" rounded="pill" @click="emit('back')">{{ readText("bilan.backToGames") }}</v-btn>
    </div>
  </section>
</template>

<style scoped>
.bilan { display: flex; flex-direction: column; gap: 16px; align-items: center; width: 100%; }
.bilan-title { font-size: 1.8rem; }
.bilan-message { font-size: 1.3rem; font-weight: 700; text-align: center; }
.bilan-rows { width: 100%; max-width: 640px; border-radius: 24px; }
.bilan-actions { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; }
</style>
