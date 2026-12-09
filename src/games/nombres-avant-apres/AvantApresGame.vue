<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import type { TextKey } from "../../locales/fr";

type SlotName = "before" | "after";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const placed = ref<Record<SlotName, number | null>>({ before: null, after: null });
const selectedCard = ref<number | null>(null);
const draggedCard = ref<number | null>(null);
const showTryAgain = ref(false);

const center = computed(() => Number(props.exercise.statement.center));
const cards = computed(() => props.exercise.statement.cards as number[]);
const freeCards = computed(() => cards.value.filter((card) => card !== placed.value.before && card !== placed.value.after));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => placed.value.before !== null && placed.value.after !== null);
interface SlotDescription { name: SlotName; labelKey: TextKey; slotKey: TextKey }
const slots: SlotDescription[] = [
  { name: "before", labelKey: "avantApres.before", slotKey: "avantApres.slotBeforeLabel" },
  { name: "after", labelKey: "avantApres.after", slotKey: "avantApres.slotAfterLabel" },
];

function expectedFor(slot: SlotName): number {
  return slot === "before" ? center.value - 1 : center.value + 1;
}

function emitAnswer(isRight: boolean): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: `${placed.value.before},${placed.value.after}`, isRight });
}

function placeCard(slot: SlotName, card: number): void {
  const isWrong = !showVerify.value && card !== expectedFor(slot);
  if (isWrong) {
    placed.value = { ...placed.value, [slot]: card };
    emitAnswer(false);
    placed.value = { ...placed.value, [slot]: null };
    return;
  }
  placed.value = { ...placed.value, [slot]: card };
  if (!showVerify.value && isComplete.value) emitAnswer(true);
  else showTryAgain.value = false;
}

function tapCard(card: number): void {
  selectedCard.value = selectedCard.value === card ? null : card;
}

function tapSlot(slot: SlotName): void {
  if (placed.value[slot] !== null) {
    placed.value = { ...placed.value, [slot]: null };
    return;
  }
  if (selectedCard.value === null) return;
  placeCard(slot, selectedCard.value);
  selectedCard.value = null;
}

function dropOnSlot(slot: SlotName): void {
  if (draggedCard.value !== null && placed.value[slot] === null) placeCard(slot, draggedCard.value);
  draggedCard.value = null;
  selectedCard.value = null;
}

function verify(): void {
  emitAnswer(props.exercise.rightAnswer === `${placed.value.before},${placed.value.after}`);
}

watch(() => props.exercise, () => {
  placed.value = { before: null, after: null };
  selectedCard.value = null;
  draggedCard.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="avant-apres-game" class="avant-apres-game">
    <h2 id="avant-apres-question" class="avant-apres-question text-ink">{{ readText("avantApres.question") }}</h2>
    <div id="avant-apres-cards" class="avant-apres-cards" role="group" :aria-label="readText('avantApres.cardsLabel')">
      <button
        v-for="card in freeCards"
        :id="`avant-apres-card-${card}`"
        :key="card"
        type="button"
        class="avant-apres-card"
        :class="{ 'avant-apres-card-selected': selectedCard === card }"
        draggable="true"
        :aria-pressed="selectedCard === card"
        :aria-label="readText(selectedCard === card ? 'avantApres.cardSelectedLabel' : 'avantApres.cardLabel', { number: card })"
        @click="tapCard(card)"
        @dragstart="draggedCard = card"
        @dragend="draggedCard = null"
      >
        {{ card }}
      </button>
    </div>
    <div id="avant-apres-row" class="avant-apres-row">
      <div v-for="slot in slots" :key="slot.name" class="avant-apres-column" :class="`avant-apres-column-${slot.name}`">
        <button
          :id="`avant-apres-slot-${slot.name}`"
          type="button"
          class="avant-apres-slot"
          :class="{ 'avant-apres-slot-filled': placed[slot.name] !== null }"
          :aria-label="placed[slot.name] === null
            ? readText(slot.slotKey, { center })
            : readText('avantApres.slotFilledLabel', { slot: readText(slot.labelKey), number: placed[slot.name] as number })"
          @click="tapSlot(slot.name)"
          @dragover.prevent
          @drop.prevent="dropOnSlot(slot.name)"
        >
          {{ placed[slot.name] ?? "?" }}
        </button>
        <span class="avant-apres-caption text-medium-emphasis">{{ readText(slot.labelKey) }}</span>
      </div>
      <div id="avant-apres-center" class="avant-apres-center">{{ center }}</div>
    </div>
    <p id="avant-apres-feedback" class="avant-apres-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="avant-apres-verify"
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
.avant-apres-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.avant-apres-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.avant-apres-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; min-height: 120px; }
.avant-apres-card { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.avant-apres-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.avant-apres-row { display: grid; grid-template-columns: 1fr auto 1fr; align-items: start; gap: 24px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-nombres), 0.08); }
.avant-apres-column { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.avant-apres-column-before { grid-column: 1; grid-row: 1; }
.avant-apres-column-after { grid-column: 3; grid-row: 1; }
.avant-apres-center { grid-column: 2; grid-row: 1; display: flex; align-items: center; justify-content: center; min-width: 120px; min-height: 144px; font-size: 4rem; font-weight: 900; border-radius: 32px; background: rgb(var(--v-theme-secondary)); color: rgb(var(--v-theme-on-secondary)); }
.avant-apres-slot { min-width: 120px; min-height: 144px; font-size: 3.5rem; font-weight: 900; border-radius: 28px; touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-info)); background: rgb(var(--v-theme-surface)); color: rgba(var(--v-theme-info), 0.6); }
.avant-apres-slot-filled { border-style: solid; color: rgb(var(--v-theme-nombres)); }
.avant-apres-caption { font-size: 1.25rem; font-weight: 700; }
.avant-apres-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .avant-apres-question { font-size: 1.5rem; }
  .avant-apres-cards { gap: 10px; }
  .avant-apres-card { min-width: 64px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
  .avant-apres-row { gap: 8px; padding: 12px; }
  .avant-apres-slot, .avant-apres-center { min-width: 72px; min-height: 96px; font-size: 2.25rem; border-radius: 20px; }
}
</style>
