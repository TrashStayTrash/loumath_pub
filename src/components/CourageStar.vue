<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ visible: boolean }>();
</script>

<template>
  <div id="courage-star" v-if="visible" class="courage-star" role="status">
    <v-icon class="courage-star-icon" icon="mdi-star" color="warning" size="64" :aria-label="readText('failure.star.label')" />
    <p class="courage-star-message">{{ readText("failure.star.message") }}</p>
  </div>
</template>

<style scoped>
.courage-star { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.courage-star-icon { animation: pop 0.8s ease-out; }
.courage-star-message { font-size: 1.3rem; font-weight: 700; text-align: center; }

@keyframes pop {
  0% { transform: scale(0.2) rotate(-40deg); opacity: 0; }
  70% { transform: scale(1.3) rotate(10deg); opacity: 1; }
  100% { transform: scale(1) rotate(0); }
}

@media (prefers-reduced-motion: reduce) {
  .courage-star-icon { animation: none; }
}
</style>
