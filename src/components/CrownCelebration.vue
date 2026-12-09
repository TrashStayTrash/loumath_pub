<script setup lang="ts">
import { onMounted } from "vue";
import { playCrownFanfare } from "../helpers/gameSounds";
import { readText } from "../helpers/readText";

const SPARKLE_COUNT = 8;
const FULL_TURN_DEGREES = 360;

defineProps<{ crownCount: number }>();

onMounted(playCrownFanfare);

function sparkleAngle(index: number): number {
  return (FULL_TURN_DEGREES / SPARKLE_COUNT) * index;
}
</script>

<template>
  <div id="crown-celebration" class="celebration" role="status">
    <div class="celebration-stage" aria-hidden="true">
      <v-icon
        v-for="index in SPARKLE_COUNT"
        :key="index"
        class="celebration-sparkle"
        :style="{ '--sparkle-angle': `${sparkleAngle(index)}deg`, '--sparkle-delay': `${index * 80}ms` }"
        icon="mdi-star-four-points"
        color="warning"
        size="28"
      />
      <v-icon class="celebration-crown" icon="mdi-crown" color="crown" size="120" />
    </div>
    <p id="crown-celebration-message" class="celebration-message">{{ readText("crown.celebration.message", { count: crownCount }) }}</p>
    <p id="crown-celebration-harder" class="celebration-harder">{{ readText("crown.celebration.harder") }}</p>
  </div>
</template>

<style scoped>
.celebration { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
.celebration-stage { position: relative; display: flex; align-items: center; justify-content: center; width: 200px; height: 160px; }
.celebration-crown { animation: crown-drop 0.9s cubic-bezier(0.3, 1.4, 0.5, 1); }
.celebration-sparkle { position: absolute; opacity: 0; animation: sparkle-burst 1.4s ease-out var(--sparkle-delay) both; }
.celebration-message { font-size: 1.5rem; font-weight: 800; }
.celebration-harder { font-size: 1.2rem; font-weight: 600; }

@keyframes crown-drop {
  0% { transform: translateY(-120px) scale(0.4); opacity: 0; }
  60% { transform: translateY(8px) scale(1.15); opacity: 1; }
  100% { transform: translateY(0) scale(1); }
}

@keyframes sparkle-burst {
  0% { transform: rotate(var(--sparkle-angle)) translateY(0) scale(0.2); opacity: 0; }
  40% { opacity: 1; }
  100% { transform: rotate(var(--sparkle-angle)) translateY(-76px) scale(1); opacity: 0.9; }
}

@media (prefers-reduced-motion: reduce) {
  .celebration-crown { animation: none; }
  .celebration-sparkle { animation: none; opacity: 0.9; transform: rotate(var(--sparkle-angle)) translateY(-76px); }
}
</style>
