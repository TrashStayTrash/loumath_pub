<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import PairImpairBaskets from "./PairImpairBaskets.vue";
import { parityOf, type Parity } from "./pairImpairExerciseGenerator";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const placed = ref<Record<number, Parity>>({});
const selectedCard = ref<number | null>(null);
const draggedCard = ref<number | null>(null);
const showTryAgain = ref(false);

const cards = computed(() => props.exercise.statement.cards as number[]);
const freeCards = computed(() => cards.value.filter((card) => placed.value[card] === undefined));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => freeCards.value.length === 0);

function givenAnswer(): string {
  return cards.value.map((card) => placed.value[card]).join(",");
}

function emitAnswer(isRight: boolean): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: givenAnswer(), isRight });
}

function placeCard(card: number, parity: Parity): void {
  if (!showVerify.value && parityOf(card) !== parity) {
    // A wrong card goes back to the pile; the engine only needs the failed attempt.
    emit("answer", { givenAnswer: `${card}:${parity}`, isRight: false });
    showTryAgain.value = true;
    return;
  }
  placed.value = { ...placed.value, [card]: parity };
  showTryAgain.value = false;
  if (!showVerify.value && isComplete.value) emitAnswer(true);
}

function tapCard(card: number): void {
  selectedCard.value = selectedCard.value === card ? null : card;
}

function tapBasket(parity: Parity): void {
  if (selectedCard.value === null) return;
  placeCard(selectedCard.value, parity);
  selectedCard.value = null;
}

function takeBack(card: number): void {
  const { [card]: _removed, ...remaining } = placed.value;
  placed.value = remaining;
}

function dropOnBasket(parity: Parity): void {
  if (draggedCard.value !== null) placeCard(draggedCard.value, parity);
  draggedCard.value = null;
  selectedCard.value = null;
}

function verify(): void {
  emitAnswer(props.exercise.rightAnswer === givenAnswer());
}

watch(() => props.exercise, () => {
  placed.value = {};
  selectedCard.value = null;
  draggedCard.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="pair-impair-game" class="pair-impair-game">
    <h2 id="pair-impair-question" class="pair-impair-question text-ink">{{ readText("pairImpair.question") }}</h2>
    <div id="pair-impair-cards" class="pair-impair-cards" role="group" :aria-label="readText('pairImpair.cardsLabel')">
      <button
        v-for="card in freeCards"
        :id="`pair-impair-card-${card}`"
        :key="card"
        type="button"
        class="pair-impair-card"
        :class="{ 'pair-impair-card-selected': selectedCard === card }"
        draggable="true"
        :aria-pressed="selectedCard === card"
        :aria-label="readText(selectedCard === card ? 'pairImpair.cardSelectedLabel' : 'pairImpair.cardLabel', { number: card })"
        @click="tapCard(card)"
        @dragstart="draggedCard = card"
        @dragend="draggedCard = null"
      >
        {{ card }}
      </button>
    </div>
    <PairImpairBaskets :cards="cards" :placed="placed" @choose="tapBasket" @drop="dropOnBasket" @take-back="takeBack" />
    <p id="pair-impair-feedback" class="pair-impair-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn
      v-if="showVerify"
      id="pair-impair-verify"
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
.pair-impair-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.pair-impair-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.pair-impair-cards { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; min-height: 120px; }
.pair-impair-card { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.pair-impair-card-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.pair-impair-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .pair-impair-question { font-size: 1.5rem; }
  .pair-impair-cards { gap: 10px; }
  .pair-impair-card { min-width: 64px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
</style>
