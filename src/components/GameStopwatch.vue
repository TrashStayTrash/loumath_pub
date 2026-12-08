<script setup lang="ts">
import { readText } from "../helpers/readText";
import { useExerciseTimerStore } from "../stores/exerciseTimerStore";

const timerStore = useExerciseTimerStore();
</script>

<template>
  <v-chip id="game-stopwatch" color="warning" size="large" prepend-icon="mdi-timer-outline">
    {{ readText("feedback.timeLeft", { seconds: timerStore.remainingSeconds }) }}
  </v-chip>
</template>
