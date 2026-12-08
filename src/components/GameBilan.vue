<script setup lang="ts">
import { computed } from "vue";
import { readText } from "../helpers/readText";
import type { GameBilanRow } from "../types/gameBilan";

const props = defineProps<{
  rows: GameBilanRow[];
  successCount: number;
  passed: boolean;
  nextLevel: number;
  finished: boolean;
}>();

const emit = defineEmits<{ next: []; retry: []; back: [] }>();

const message = computed(() => {
  if (props.passed && props.finished) return readText("bilan.finished", { success: props.successCount });
  if (props.passed) return readText("bilan.passed", { success: props.successCount, level: props.nextLevel });
  return readText("bilan.retry", { success: props.successCount });
});
</script>

<template>
  <section id="game-bilan" class="bilan">
    <h2 id="game-bilan-title" class="bilan-title">{{ readText("bilan.title") }}</h2>
    <p id="game-bilan-message" class="bilan-message">{{ message }}</p>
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
