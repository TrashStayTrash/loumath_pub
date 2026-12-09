<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import SequenceBoard from "./SequenceBoard.vue";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const sequence = computed(() => props.exercise.statement.sequence as number[]);
const gapPositions = computed(() => props.exercise.statement.gapPositions as number[]);
const cards = computed(() => props.exercise.statement.cards as number[]);
const step = computed(() => Number(props.exercise.statement.step));
const showHint = computed(() => props.exercise.statement.showHint === true);
const hintKey = computed(() => (props.exercise.statement.isBackward === true ? "suites.hintBackward" : "suites.hintForward"));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));

const placed = ref<(number | null)[]>([]);
const selectedCard = ref<number | null>(null);
const draggedCard = ref<number | null>(null);
const showTryAgain = ref(false);

const isComplete = computed(() => placed.value.every((value) => value !== null));

function expectedFor(gapIndex: number): number {
  return sequence.value[gapPositions.value[gapIndex]];
}

function resetPlacement(): void {
  placed.value = gapPositions.value.map(() => null);
  selectedCard.value = null;
  draggedCard.value = null;
  showTryAgain.value = false;
}

function setSlot(gapIndex: number, value: number | null): void {
  placed.value = placed.value.map((current, index) => (index === gapIndex ? value : current));
}

function emitAnswer(isRight: boolean): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: placed.value.join(","), isRight });
}

function placeCard(gapIndex: number, card: number): void {
  setSlot(gapIndex, card);
  const isWrong = !showVerify.value && card !== expectedFor(gapIndex);
  if (isWrong) {
    emitAnswer(false);
    setSlot(gapIndex, null);
  } else if (!showVerify.value && isComplete.value) {
    emitAnswer(true);
  } else {
    showTryAgain.value = false;
  }
}

function tapCard(card: number): void {
  selectedCard.value = selectedCard.value === card ? null : card;
}

function tapSlot(gapIndex: number): void {
  if (placed.value[gapIndex] !== null) {
    setSlot(gapIndex, null);
    return;
  }
  if (selectedCard.value === null) return;
  const card = selectedCard.value;
  selectedCard.value = null;
  placeCard(gapIndex, card);
}

function dropOnSlot(gapIndex: number): void {
  const card = draggedCard.value;
  draggedCard.value = null;
  selectedCard.value = null;
  if (card !== null && placed.value[gapIndex] === null) placeCard(gapIndex, card);
}

function verify(): void {
  emitAnswer(props.exercise.rightAnswer === placed.value.join(","));
}

watch(() => props.exercise, resetPlacement, { immediate: true });
</script>

<template>
  <div id="suites-game" class="suites-game">
    <h2 id="suites-question" class="suites-question text-ink">{{ readText("suites.question") }}</h2>
    <SequenceBoard :sequence="sequence" :gap-positions="gapPositions" :placed="placed" @slot-tap="tapSlot" @slot-drop="dropOnSlot" />
    <p id="suites-hint" class="suites-hint text-medium-emphasis">{{ showHint ? readText(hintKey, { step }) : "" }}</p>
    <div id="suites-cards" class="suites-cards" role="group" :aria-label="readText('suites.cardsLabel')">
      <button
        v-for="card in cards"
        :id="`suites-card-${card}`"
        :key="card"
        type="button"
        class="suites-card"
        :class="{ 'suites-card-selected': selectedCard === card, 'suites-card-placed': placed.includes(card) }"
        :disabled="placed.includes(card)"
        :draggable="!placed.includes(card)"
        :aria-pressed="selectedCard === card"
        :aria-label="readText(selectedCard === card ? 'suites.cardSelectedLabel' : 'suites.cardLabel', { number: card })"
        @click="tapCard(card)"
        @dragstart="draggedCard = card"
        @dragend="draggedCard = null"
      >
        {{ card }}
      </button>
    </div>
    <p id="suites-feedback" class="suites-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="suites-verify"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="!isComplete"
      @click="verify"
    >
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.suites-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.suites-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.suites-hint { min-height: 2rem; font-size: 1.5rem; font-weight: 700; }
.suites-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; min-height: 120px; }
.suites-card { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: clamp(1.75rem, 4vw, 3rem); font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.suites-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.suites-card-placed { visibility: hidden; }
.suites-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .suites-question { font-size: 1.5rem; }
  .suites-cards { gap: 10px; }
  .suites-card { min-width: 64px; min-height: 80px; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .suites-card-selected { transform: none; }
}
</style>
