<script setup lang="ts">
import { readText } from "../helpers/readText";
import CrownBadge from "./CrownBadge.vue";
import LevelDots from "./LevelDots.vue";
import StarBadge from "./StarBadge.vue";

defineProps<{
  stars: number;
  name: string;
  description: string;
  level: number;
  crowns: number;
  finished: boolean;
  color: string;
  replayBusy: boolean;
}>();

const emit = defineEmits<{ replay: [] }>();
</script>

<template>
  <v-card class="game-card" :class="{ finished }" rounded="xl" elevation="2" min-height="150">
    <div class="card-head">
      <h2 class="game-name">{{ name }}</h2>
      <div class="card-badges">
        <CrownBadge :count="crowns" :highlighted="crowns > 0" />
        <StarBadge :count="stars" :aria-label="readText('subjectView.gameStars', { count: stars })" />
      </div>
    </div>
    <p class="game-description">{{ description }}</p>
    <slot name="notice" />
    <div v-if="finished" class="finished-label">
      <v-icon icon="mdi-crown" color="crown" />
      <strong>{{ readText("game.finished") }}</strong>
      <v-btn class="replay-button" color="primary" rounded="pill" size="large" :loading="replayBusy" @click.stop="emit('replay')">{{ readText("subjectView.replay") }}</v-btn>
    </div>
    <LevelDots v-else :level="level" :color="color" />
  </v-card>
</template>

<style scoped>
.game-card { padding: 20px; cursor: pointer; }
.game-card.finished { border: 3px solid rgb(var(--v-theme-crown)); }
.card-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.card-badges { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }
.game-name { font-family: "Fredoka Variable", sans-serif; font-size: 1.4rem; color: rgb(var(--v-theme-ink)); }
.game-description { color: rgb(var(--v-theme-ink-soft)); margin: 8px 0 16px; }
.finished-label { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; color: rgb(var(--v-theme-crown-ink)); font-size: 1.2rem; }
</style>
