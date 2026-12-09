<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import NumberLineTrack from "./NumberLineTrack.vue";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const placedValue = ref<number | null>(null);
const isCardSelected = ref(false);
const isCardDragged = ref(false);
const showTryAgain = ref(false);

const target = computed(() => Number(props.exercise.statement.target));
const maximum = computed(() => Number(props.exercise.statement.maximum));
const tickStep = computed(() => Number(props.exercise.statement.tickStep));
const labels = computed(() => props.exercise.statement.labels as number[]);
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isCardFree = computed(() => placedValue.value === null);

function emitAnswer(value: number): void {
  const isRight = value === target.value;
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: String(value), isRight });
}

function placeCard(value: number): void {
  isCardSelected.value = false;
  if (showVerify.value) {
    placedValue.value = value;
    showTryAgain.value = false;
    return;
  }
  emitAnswer(value);
}

function tapCard(): void {
  isCardSelected.value = !isCardSelected.value;
}

function tapSlot(value: number): void {
  if (placedValue.value === value) {
    placedValue.value = null;
    return;
  }
  if (isCardFree.value && isCardSelected.value) placeCard(value);
}

function dropOnSlot(value: number): void {
  if (isCardFree.value && isCardDragged.value) placeCard(value);
  isCardDragged.value = false;
}

function verify(): void {
  if (placedValue.value !== null) emitAnswer(placedValue.value);
}

watch(() => props.exercise, () => {
  placedValue.value = null;
  isCardSelected.value = false;
  isCardDragged.value = false;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="droite-numerique-game" class="droite-numerique-game">
    <h2 id="droite-numerique-question" class="droite-numerique-question text-ink">{{ readText("droiteNumerique.question") }}</h2>
    <div class="droite-numerique-card-zone">
      <button
        v-if="isCardFree"
        id="droite-numerique-card"
        type="button"
        class="droite-numerique-card"
        :class="{ 'droite-numerique-card-selected': isCardSelected }"
        draggable="true"
        :aria-pressed="isCardSelected"
        :aria-label="readText(isCardSelected ? 'droiteNumerique.cardSelectedLabel' : 'droiteNumerique.cardLabel', { number: target })"
        @click="tapCard"
        @dragstart="isCardDragged = true"
        @dragend="isCardDragged = false"
      >
        {{ target }}
      </button>
    </div>
    <NumberLineTrack
      :maximum="maximum"
      :tick-step="tickStep"
      :labels="labels"
      :placed-value="placedValue"
      @slot-tap="tapSlot"
      @slot-drop="dropOnSlot"
    />
    <p id="droite-numerique-feedback" class="droite-numerique-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="droite-numerique-verify"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="placedValue === null"
      @click="verify"
    >
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.droite-numerique-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.droite-numerique-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.droite-numerique-card-zone { display: flex; justify-content: center; min-height: 128px; }
.droite-numerique-card { min-width: 112px; min-height: 128px; padding: 0 20px; font-size: 3.5rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.droite-numerique-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.droite-numerique-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .droite-numerique-question { font-size: 1.5rem; }
  .droite-numerique-card { min-width: 80px; min-height: 96px; font-size: 2.5rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .droite-numerique-card-selected { transform: none; }
}
</style>
