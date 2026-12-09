<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import MemoireCard from "./MemoireCard.vue";
import { readDeck, reshuffleDeck, type MemoireCardData } from "./memoireDeck";

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const CARDS_PER_TRY = 2;
const HIDE_DELAY_MS = 900;
const RESHUFFLE_DELAY_MS = 450;
const FINISH_DELAY_MS = 900;

const deck = ref<MemoireCardData[]>([]);
const pairs = computed(() => Number(props.exercise.statement.pairs));
const faceUp = ref<number[]>([]);
const foundPairs = ref<number[]>([]);
const errors = ref(0);
const isLocked = ref(false);
const isOutOfTries = ref(false);
const pendingTimers: number[] = [];

function schedule(action: () => void, delay: number): void {
  pendingTimers.push(window.setTimeout(action, delay));
}

function clearTimers(): void {
  pendingTimers.splice(0).forEach((timer) => window.clearTimeout(timer));
}

function resetBoard(): void {
  clearTimers();
  faceUp.value = [];
  foundPairs.value = [];
  errors.value = 0;
  isLocked.value = false;
  isOutOfTries.value = false;
}

function startExercise(): void {
  resetBoard();
  deck.value = readDeck(props.exercise);
}

/** Cards flip back first, then the same cards come back in a new order (the statement is not changed). */
function restartExercise(): void {
  resetBoard();
  isLocked.value = true;
  schedule(() => {
    deck.value = reshuffleDeck(deck.value);
    isLocked.value = false;
  }, RESHUFFLE_DELAY_MS);
}

/** The game only supports a mode without retry, so a wrong answer always moves the series on. */
function skipExercise(): void {
  isOutOfTries.value = false;
  emit("answer", { givenAnswer: String(errors.value), isRight: false });
}

function finish(): void {
  isLocked.value = true;
  schedule(() => emit("answer", { givenAnswer: String(errors.value), isRight: errors.value <= pairs.value }), FINISH_DELAY_MS);
}

function judgePair(): void {
  const [first, second] = faceUp.value;
  if (deck.value[first].pairIndex === deck.value[second].pairIndex) {
    foundPairs.value.push(deck.value[first].pairIndex);
    faceUp.value = [];
    if (foundPairs.value.length === pairs.value) finish();
    return;
  }
  errors.value += 1;
  if (errors.value > pairs.value) {
    isLocked.value = true;
    isOutOfTries.value = true;
    return;
  }
  isLocked.value = true;
  schedule(() => {
    faceUp.value = [];
    isLocked.value = false;
  }, HIDE_DELAY_MS);
}

function pick(position: number): void {
  const isAlreadyOpen = faceUp.value.includes(position) || foundPairs.value.includes(deck.value[position].pairIndex);
  if (isLocked.value || isAlreadyOpen) return;
  faceUp.value.push(position);
  if (faceUp.value.length === CARDS_PER_TRY) judgePair();
}

function cardLabel(position: number): string {
  const card = deck.value[position];
  const number = position + 1;
  if (foundPairs.value.includes(card.pairIndex)) return readText("memoire.cardFound", { number, text: card.text });
  if (faceUp.value.includes(position)) return readText("memoire.cardShown", { number, text: card.text });
  return readText("memoire.cardLabel", { number });
}

watch(() => props.exercise, startExercise, { immediate: true });
onBeforeUnmount(clearTimers);
</script>

<template>
  <div id="memoire-game" class="memoire-game">
    <h2 id="memoire-question" class="memoire-question text-ink">{{ readText("memoire.instruction") }}</h2>
    <div class="memoire-info">
      <v-chip id="memoire-status" color="primary" variant="tonal" size="large">{{ readText("memoire.status", { pairs }) }}</v-chip>
      <p id="memoire-errors" class="memoire-errors text-ink-soft">{{ readText("memoire.errors", { count: errors, max: pairs }) }}</p>
    </div>
    <div id="memoire-board" class="memoire-board">
      <MemoireCard
        v-for="(card, position) in deck"
        :id="`memoire-card-${position}`"
        :key="position"
        :label="cardLabel(position)"
        :text="card.text"
        :is-face-up="faceUp.includes(position)"
        :is-found="foundPairs.includes(card.pairIndex)"
        @pick="pick(position)"
      />
    </div>
    <v-card v-if="isOutOfTries" id="memoire-out-of-tries" class="memoire-out" color="surface" variant="flat" role="alert">
      <p id="memoire-out-message" class="memoire-out-message text-ink">{{ readText("memoire.outOfTries") }}</p>
      <div class="memoire-out-actions">
        <v-btn id="memoire-restart" color="primary" size="x-large" @click="restartExercise">{{ readText("memoire.restart") }}</v-btn>
        <v-btn id="memoire-next" color="secondary" variant="tonal" size="x-large" @click="skipExercise">{{ readText("memoire.next") }}</v-btn>
      </div>
    </v-card>
  </div>
</template>

<style scoped>
.memoire-game { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%; }
.memoire-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.memoire-info { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.memoire-errors { font-size: 1.25rem; font-weight: 800; }
.memoire-out { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 24px; width: 100%; max-width: 760px; }
.memoire-out-message { font-size: 1.5rem; font-weight: 800; text-align: center; }
.memoire-out-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.memoire-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; width: 100%; max-width: 760px; }
@media (min-width: 600px) {
  .memoire-board { grid-template-columns: repeat(4, 1fr); }
}
@media (min-width: 1200px) {
  .memoire-board { grid-template-columns: repeat(6, 1fr); max-width: 1000px; }
}
@media (max-width: 600px) {
  .memoire-question { font-size: 1.5rem; }
}
</style>
