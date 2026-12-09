<script setup lang="ts">
import StoryProblemGame from "../../components/StoryProblemGame.vue";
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
  <StoryProblemGame :exercise="exercise" :correction-mode="correctionMode" @answer="emit('answer', $event)" />
</template>
