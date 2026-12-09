<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import type { OrderingDirection } from "./orderingExerciseGenerator";

const WORD_SEPARATOR = ",";
const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const cards = computed(() => props.exercise.statement.words as string[]);
const direction = computed(() => props.exercise.statement.direction as OrderingDirection);
const expected = computed(() => props.exercise.rightAnswer.split(WORD_SEPARATOR));
const placed = ref<(string | null)[]>([]);
const selectedCard = ref<string | null>(null);
const draggedCard = ref<string | null>(null);
const showTryAgain = ref(false);

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const questionKey = computed(() => (props.exercise.statement.sharedLetter === true ? "motsOrdreAlphabetique.questionShared" : "motsOrdreAlphabetique.question"));
const isComplete = computed(() => placed.value.every((word) => word !== null));
const freeCards = computed(() => cards.value.filter((card) => !placed.value.includes(card)));

function resetState(): void {
  placed.value = cards.value.map(() => null);
  selectedCard.value = null;
  draggedCard.value = null;
  showTryAgain.value = false;
}

function emitAnswer(isRight: boolean, givenWords: (string | null)[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: givenWords.join(WORD_SEPARATOR), isRight });
}

function placeCard(index: number, card: string): void {
  const next = [...placed.value];
  next[index] = card;
  if (!showVerify.value && card !== expected.value[index]) {
    emitAnswer(false, next);
    return;
  }
  placed.value = next;
  if (!showVerify.value && isComplete.value) emitAnswer(true, next);
  else showTryAgain.value = false;
}

function tapCard(card: string): void {
  selectedCard.value = selectedCard.value === card ? null : card;
}

function tapSlot(index: number): void {
  if (placed.value[index] !== null) {
    placed.value = placed.value.map((word, slot) => (slot === index ? null : word));
    return;
  }
  if (selectedCard.value === null) return;
  placeCard(index, selectedCard.value);
  selectedCard.value = null;
}

function dropOnSlot(index: number): void {
  if (draggedCard.value !== null && placed.value[index] === null) placeCard(index, draggedCard.value);
  draggedCard.value = null;
  selectedCard.value = null;
}

function slotLabel(index: number): string {
  const word = placed.value[index];
  const position = index + 1;
  return word === null ? readText("motsOrdreAlphabetique.slotLabel", { position }) : readText("motsOrdreAlphabetique.slotFilledLabel", { position, word });
}

function verify(): void {
  emitAnswer(props.exercise.rightAnswer === placed.value.join(WORD_SEPARATOR), placed.value);
}

watch(() => props.exercise, resetState, { immediate: true });
</script>

<template>
  <div id="mots-ordre-game" class="mots-game">
    <h2 id="mots-ordre-question" class="mots-question text-ink">{{ readText(questionKey) }}</h2>
    <p id="mots-ordre-direction" class="mots-direction text-primary" :aria-label="readText('motsOrdreAlphabetique.directionLabel')">
      {{ readText(`motsOrdreAlphabetique.direction.${direction}`) }}
    </p>
    <div id="mots-ordre-cards" class="mots-cards" role="group" :aria-label="readText('motsOrdreAlphabetique.cardsLabel')">
      <button
        v-for="card in freeCards"
        :id="`mots-ordre-card-${card}`"
        :key="card"
        type="button"
        class="mots-card"
        :class="{ 'mots-card-selected': selectedCard === card }"
        draggable="true"
        :aria-pressed="selectedCard === card"
        :aria-label="readText(selectedCard === card ? 'motsOrdreAlphabetique.cardSelectedLabel' : 'motsOrdreAlphabetique.cardLabel', { word: card })"
        @click="tapCard(card)"
        @dragstart="draggedCard = card"
        @dragend="draggedCard = null"
      >
        <span class="mots-first-letter">{{ card.charAt(0) }}</span>{{ card.slice(1) }}
      </button>
    </div>
    <div id="mots-ordre-slots" class="mots-slots">
      <button
        v-for="(word, index) in placed"
        :id="`mots-ordre-slot-${index}`"
        :key="index"
        type="button"
        class="mots-slot"
        :class="{ 'mots-slot-filled': word !== null }"
        :aria-label="slotLabel(index)"
        @click="tapSlot(index)"
        @dragover.prevent
        @drop.prevent="dropOnSlot(index)"
      >
        {{ word ?? index + 1 }}
      </button>
    </div>
    <p id="mots-ordre-feedback" class="mots-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="mots-ordre-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.mots-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.mots-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.mots-direction { padding: 8px 24px; font-size: 1.5rem; font-weight: 800; border-radius: 999px; background: rgba(var(--v-theme-mots), 0.12); }
.mots-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; min-height: 96px; }
.mots-card { min-width: 120px; min-height: 96px; padding: 0 24px; font-size: 2.25rem; font-weight: 800; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-mots), 0.15); color: rgb(var(--v-theme-ink)); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.mots-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.mots-first-letter { color: rgb(var(--v-theme-nombres)); }
.mots-slots { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; padding: 24px; width: 100%; max-width: 1400px; border-radius: 32px; background: rgba(var(--v-theme-mots), 0.08); }
.mots-slot { min-width: 160px; min-height: 96px; padding: 0 16px; font-size: 2rem; font-weight: 800; border-radius: 28px; touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); color: rgba(var(--v-theme-primary), 0.7); }
.mots-slot-filled { border-style: solid; color: rgb(var(--v-theme-ink)); }
.mots-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .mots-question { font-size: 1.5rem; }
  .mots-cards { gap: 10px; }
  .mots-card { min-width: 88px; min-height: 72px; padding: 0 12px; font-size: 1.5rem; border-radius: 20px; }
  .mots-slots { gap: 8px; padding: 12px; }
  .mots-slot { min-width: 120px; min-height: 72px; font-size: 1.25rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .mots-card { transition: none; }
}
</style>
