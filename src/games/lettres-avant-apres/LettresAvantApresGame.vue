<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const offsets = computed(() => props.exercise.statement.offsets as number[]);
const cards = computed(() => props.exercise.statement.cards as string[]);
const center = computed(() => String(props.exercise.statement.center));
const expected = computed(() => props.exercise.rightAnswer.split(","));
const placed = ref<(string | null)[]>([]);
const selectedCard = ref<string | null>(null);
const draggedCard = ref<string | null>(null);
const showTryAgain = ref(false);

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => placed.value.every((letter) => letter !== null));
const freeCards = computed(() => cards.value.filter((card) => !placed.value.includes(card)));
const questionKey = computed(() => (offsets.value.length > 2 ? "lettresAvantApres.questionDouble" : "lettresAvantApres.question"));
/** Slots in reading order with the centre letter between the "before" and "after" slots. */
const row = computed(() => {
  const slotItems = offsets.value.map((offset, index) => ({ kind: "slot" as const, index, offset }));
  const centerIndex = slotItems.findIndex((item) => item.offset > 0);
  return [...slotItems.slice(0, centerIndex), { kind: "center" as const, index: -1, offset: 0 }, ...slotItems.slice(centerIndex)];
});

function resetState(): void {
  placed.value = offsets.value.map(() => null);
  selectedCard.value = null;
  draggedCard.value = null;
  showTryAgain.value = false;
}

function captionOf(offset: number): string {
  return readText(offset < 0 ? "lettresAvantApres.before" : "lettresAvantApres.after");
}

function emitAnswer(isRight: boolean, givenLetters: (string | null)[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: givenLetters.join(","), isRight });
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
    placed.value = placed.value.map((letter, slot) => (slot === index ? null : letter));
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

function slotLabel(index: number, offset: number): string {
  const letter = placed.value[index];
  const position = captionOf(offset);
  return letter === null
    ? readText("lettresAvantApres.slotLabel", { position, center: center.value })
    : readText("lettresAvantApres.slotFilledLabel", { position, letter });
}

function verify(): void {
  emitAnswer(props.exercise.rightAnswer === placed.value.join(","), placed.value);
}

watch(() => props.exercise, resetState, { immediate: true });
</script>

<template>
  <div id="lettres-avant-apres-game" class="lettres-game">
    <h2 id="lettres-avant-apres-question" class="lettres-question text-ink">{{ readText(questionKey) }}</h2>
    <div id="lettres-avant-apres-cards" class="lettres-cards" role="group" :aria-label="readText('lettresAvantApres.cardsLabel')">
      <button
        v-for="card in freeCards"
        :id="`lettres-avant-apres-card-${card}`"
        :key="card"
        type="button"
        class="lettres-card"
        :class="{ 'lettres-card-selected': selectedCard === card }"
        draggable="true"
        :aria-pressed="selectedCard === card"
        :aria-label="readText(selectedCard === card ? 'lettresAvantApres.cardSelectedLabel' : 'lettresAvantApres.cardLabel', { letter: card })"
        @click="tapCard(card)"
        @dragstart="draggedCard = card"
        @dragend="draggedCard = null"
      >
        {{ card }}
      </button>
    </div>
    <div id="lettres-avant-apres-row" class="lettres-row">
      <template v-for="item in row" :key="item.offset">
        <div v-if="item.kind === 'center'" id="lettres-avant-apres-center" class="lettres-center" :aria-label="readText('lettresAvantApres.centerLabel', { center })">{{ center }}</div>
        <div v-else class="lettres-column">
          <button
            :id="`lettres-avant-apres-slot-${item.index}`"
            type="button"
            class="lettres-slot"
            :class="{ 'lettres-slot-filled': placed[item.index] !== null }"
            :aria-label="slotLabel(item.index, item.offset)"
            @click="tapSlot(item.index)"
            @dragover.prevent
            @drop.prevent="dropOnSlot(item.index)"
          >
            {{ placed[item.index] ?? "?" }}
          </button>
          <span class="lettres-caption text-medium-emphasis">{{ captionOf(item.offset) }}</span>
        </div>
      </template>
    </div>
    <p id="lettres-avant-apres-feedback" class="lettres-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="lettres-avant-apres-verify"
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
.lettres-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.lettres-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.lettres-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; min-height: 120px; }
.lettres-card { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-lettres), 0.15); color: rgb(var(--v-theme-lettres)); border: 4px solid rgba(var(--v-theme-lettres), 0.3); transition: transform 0.15s; }
.lettres-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.lettres-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; gap: 24px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-lettres), 0.08); }
.lettres-column { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.lettres-center { display: flex; align-items: center; justify-content: center; min-width: 120px; min-height: 144px; font-size: 4rem; font-weight: 900; border-radius: 32px; background: rgb(var(--v-theme-lettres)); color: rgb(var(--v-theme-on-primary)); }
.lettres-slot { min-width: 120px; min-height: 144px; font-size: 3.5rem; font-weight: 900; border-radius: 28px; touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-nombres)); background: rgb(var(--v-theme-surface)); color: rgba(var(--v-theme-nombres), 0.6); }
.lettres-slot-filled { border-style: solid; color: rgb(var(--v-theme-lettres)); }
.lettres-caption { font-size: 1.25rem; font-weight: 700; }
.lettres-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .lettres-question { font-size: 1.5rem; }
  .lettres-cards { gap: 10px; }
  .lettres-card { min-width: 64px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
  .lettres-row { gap: 8px; padding: 12px; }
  .lettres-slot, .lettres-center { min-width: 64px; min-height: 96px; font-size: 2.25rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .lettres-card { transition: none; }
}
</style>
