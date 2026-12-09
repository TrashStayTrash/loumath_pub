<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import type { OrdreDirection } from "./ordreExerciseGenerator";

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
  isHintUnlocked?: boolean;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const numbers = ref<number[]>([]);
const selectedIndex = ref<number | null>(null);
const draggedIndex = ref<number | null>(null);
const showTryAgain = ref(false);

const direction = computed(() => props.exercise.statement.direction as OrdreDirection);
const showHint = computed(() => props.exercise.statement.showHint === true || props.isHintUnlocked === true);
const verifyTextKey = computed(() => (props.correctionMode === "at_next_question" ? "feedback.next" : "feedback.verify"));

function resetFromExercise(): void {
  numbers.value = [...(props.exercise.statement.numbers as number[])];
  selectedIndex.value = null;
  draggedIndex.value = null;
  showTryAgain.value = false;
}

function swapCards(first: number, second: number): void {
  const copy = [...numbers.value];
  [copy[first], copy[second]] = [copy[second], copy[first]];
  numbers.value = copy;
  showTryAgain.value = false;
}

function tapCard(index: number): void {
  if (selectedIndex.value === null) {
    selectedIndex.value = index;
    return;
  }
  if (selectedIndex.value !== index) swapCards(selectedIndex.value, index);
  selectedIndex.value = null;
}

function dropOnCard(index: number): void {
  if (draggedIndex.value !== null && draggedIndex.value !== index) swapCards(draggedIndex.value, index);
  draggedIndex.value = null;
  selectedIndex.value = null;
}

function verify(): void {
  const givenAnswer = numbers.value.join(",");
  const isRight = givenAnswer === props.exercise.rightAnswer;
  showTryAgain.value = !isRight && props.correctionMode !== "at_next_question" && props.correctionMode !== "at_verify";
  emit("answer", { givenAnswer, isRight });
}

watch(() => props.exercise, resetFromExercise, { immediate: true });
</script>

<template>
  <div id="ordre-game" class="ordre-game">
    <h2 id="ordre-question" class="ordre-question text-ink">
      {{ readText("ordre.question", { count: numbers.length }) }}
    </h2>
    <v-btn-toggle
      id="ordre-direction"
      class="ordre-direction"
      :model-value="direction"
      mandatory
      disabled
      rounded="xl"
      color="secondary"
      :aria-label="readText('ordre.directionLabel')"
    >
      <v-btn id="ordre-direction-ascending" value="ascending" size="large">{{ readText("ordre.direction.ascending") }}</v-btn>
      <v-btn id="ordre-direction-descending" value="descending" size="large">{{ readText("ordre.direction.descending") }}</v-btn>
    </v-btn-toggle>
    <p v-if="showHint" id="ordre-hint" class="ordre-hint text-medium-emphasis">{{ readText(`ordre.hint.${direction}`) }}</p>
    <div id="ordre-cards" class="ordre-cards" role="group" :aria-label="readText('ordre.cardsLabel')">
      <button
        v-for="(number, index) in numbers"
        :id="`ordre-card-${index}`"
        :key="number"
        type="button"
        class="ordre-card"
        :class="{ 'ordre-card-selected': selectedIndex === index }"
        draggable="true"
        :aria-pressed="selectedIndex === index"
        :aria-label="readText(selectedIndex === index ? 'ordre.cardSelectedLabel' : 'ordre.cardLabel', { number })"
        @click="tapCard(index)"
        @dragstart="draggedIndex = index"
        @dragover.prevent
        @drop.prevent="dropOnCard(index)"
        @dragend="draggedIndex = null"
      >
        {{ number }}
      </button>
    </div>
    <v-btn id="ordre-verify" color="primary" size="x-large" rounded="xl" @click="verify">{{ readText(verifyTextKey) }}</v-btn>
    <p id="ordre-feedback" class="ordre-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
  </div>
</template>

<style scoped>
.ordre-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.ordre-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.ordre-hint { font-size: 1.25rem; font-weight: 700; text-align: center; max-width: 900px; }
.ordre-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.ordre-card { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.ordre-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.ordre-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .ordre-question { font-size: 1.5rem; }
  .ordre-hint { font-size: 1rem; }
  .ordre-cards { gap: 10px; }
  .ordre-card { min-width: 64px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
</style>
