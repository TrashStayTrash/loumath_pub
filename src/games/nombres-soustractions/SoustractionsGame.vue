<script setup lang="ts">
import ArithmeticGame from "../../components/ArithmeticGame.vue";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";

defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();
</script>

<template>
  <ArithmeticGame
    text-prefix="soustractions"
    operator="subtract"
    :exercise="exercise"
    :aids="aids"
    :correction-mode="correctionMode"
    @answer="emit('answer', $event)"
  />
</template>
