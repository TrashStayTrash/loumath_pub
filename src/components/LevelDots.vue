<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ level: number; color: string }>();
const levels = [1, 2, 3, 4, 5];
</script>

<template>
  <div class="level-dots">
    <span
      v-for="step in levels"
      :key="step"
      class="dot"
      :class="{ current: step === level, done: step < level, locked: step > level }"
      :style="{ '--dot-color': `rgb(var(--v-theme-${color}))` }"
    >{{ step }}</span>
    <strong class="level-label" :style="{ color: `rgb(var(--v-theme-${color}))` }">{{ readText("game.level", { level }) }}</strong>
  </div>
</template>

<style scoped>
.level-dots { display: flex; align-items: center; gap: 8px; }
.dot {
  width: 36px; height: 36px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  font-weight: 800; color: rgb(var(--v-theme-ink-soft));
  border: 2px dashed rgba(var(--v-theme-ink-soft), 0.4);
}
.dot.done { background: color-mix(in srgb, var(--dot-color) 18%, white); color: var(--dot-color); border: none; }
.dot.current { background: var(--dot-color); color: rgb(var(--v-theme-surface)); border: none; }
.level-label { margin-left: 6px; }
</style>
