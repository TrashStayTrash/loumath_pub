<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { canSpeakEnglish, speakEnglishWord } from "../../helpers/speakEnglishWord";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import { shuffle } from "../../helpers/shuffle";
import AnglaisMemoireCard from "./AnglaisMemoireCard.vue";
import { readAnglaisMemoireDeck, readAnglaisMemoireWordMode, type AnglaisMemoireCardData } from "./anglaisMemoireDeck";

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

/** `mistake` is sent at each wrong pair (with a tip) so the app can play the gentle error reaction. */
const emit = defineEmits<{ answer: [event: GameAnswerEvent]; mistake: [tip: string] }>();

const CARDS_PER_TRY = 2;
const HIDE_DELAY_MS = 900;
const RESHUFFLE_DELAY_MS = 450;
const FINISH_DELAY_MS = 900;

const deck = ref<AnglaisMemoireCardData[]>([]);
const pairs = computed(() => Number(props.exercise.statement.pairs));
const wordMode = computed(() => readAnglaisMemoireWordMode(props.exercise));
const isWordHidden = computed(() => wordMode.value === "heard" && canSpeakEnglish());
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
  deck.value = readAnglaisMemoireDeck(props.exercise);
}

/** Cards flip back first, then the same cards come back in a new order (the statement is not changed). */
function restartExercise(): void {
  resetBoard();
  isLocked.value = true;
  schedule(() => {
    deck.value = shuffle(deck.value);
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
  isLocked.value = true;
  emit("mistake", readText("anglaisMemoire.pairTip"));
  if (errors.value > pairs.value) {
    isOutOfTries.value = true;
    return;
  }
  schedule(() => {
    faceUp.value = [];
    isLocked.value = false;
  }, HIDE_DELAY_MS);
}

function speakIfNeeded(card: AnglaisMemoireCardData): void {
  if (card.kind === "word" && wordMode.value !== "shown") speakEnglishWord(card.entry.word);
}

function pick(position: number): void {
  const isAlreadyOpen = faceUp.value.includes(position) || foundPairs.value.includes(deck.value[position].pairIndex);
  if (isLocked.value || isAlreadyOpen) return;
  faceUp.value.push(position);
  speakIfNeeded(deck.value[position]);
  if (faceUp.value.length === CARDS_PER_TRY) judgePair();
}

function cardLabel(position: number): string {
  const card = deck.value[position];
  const number = position + 1;
  const isRevealed = foundPairs.value.includes(card.pairIndex) || faceUp.value.includes(position);
  if (!isRevealed) return readText("anglaisMemoire.cardLabel", { number });
  const text = card.kind === "word" && isWordHidden.value ? readText("anglaisMemoire.wordHeard") : card.entry.word;
  return readText("anglaisMemoire.cardShown", { number, text });
}

watch(() => props.exercise, startExercise, { immediate: true });
onBeforeUnmount(clearTimers);
</script>

<template>
  <div id="anglais-memoire-game" class="anglais-memoire-game">
    <h2 id="anglais-memoire-question" class="anglais-memoire-question text-ink">{{ readText("anglaisMemoire.instruction") }}</h2>
    <div class="anglais-memoire-info">
      <v-chip id="anglais-memoire-status" color="primary" variant="tonal" size="large">{{ readText("anglaisMemoire.status", { pairs }) }}</v-chip>
      <p id="anglais-memoire-errors" class="anglais-memoire-errors text-ink-soft">{{ readText("anglaisMemoire.errors", { count: errors, max: pairs }) }}</p>
    </div>
    <div id="anglais-memoire-board" class="anglais-memoire-board">
      <AnglaisMemoireCard
        v-for="(card, position) in deck"
        :id="`anglais-memoire-card-${position}`"
        :key="position"
        :label="cardLabel(position)"
        :card="card"
        :is-face-up="faceUp.includes(position)"
        :is-found="foundPairs.includes(card.pairIndex)"
        :is-word-hidden="isWordHidden"
        @pick="pick(position)"
      />
    </div>
    <v-card v-if="isOutOfTries" id="anglais-memoire-out-of-tries" class="anglais-memoire-out" color="surface" variant="flat" role="alert">
      <p id="anglais-memoire-out-message" class="anglais-memoire-out-message text-ink">{{ readText("anglaisMemoire.outOfTries") }}</p>
      <div class="anglais-memoire-out-actions">
        <v-btn id="anglais-memoire-restart" color="primary" size="x-large" @click="restartExercise">{{ readText("anglaisMemoire.restart") }}</v-btn>
        <v-btn id="anglais-memoire-next" color="secondary" variant="tonal" size="x-large" @click="skipExercise">{{ readText("anglaisMemoire.next") }}</v-btn>
      </div>
    </v-card>
    <p id="anglais-memoire-credit" class="anglais-memoire-credit text-ink-soft">{{ readText("english.imagesCredit") }}</p>
  </div>
</template>

<style scoped>
.anglais-memoire-game { display: flex; flex-direction: column; align-items: center; gap: 16px; width: 100%; }
.anglais-memoire-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.anglais-memoire-info { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.anglais-memoire-errors { font-size: 1.25rem; font-weight: 800; }
.anglais-memoire-credit { font-size: 1rem; text-align: center; }
.anglais-memoire-out { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 24px; width: 100%; max-width: 760px; }
.anglais-memoire-out-message { font-size: 1.5rem; font-weight: 800; text-align: center; }
.anglais-memoire-out-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; }
.anglais-memoire-board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; width: 100%; max-width: 760px; }
@media (min-width: 600px) {
  .anglais-memoire-board { grid-template-columns: repeat(4, 1fr); }
}
@media (min-width: 1200px) {
  .anglais-memoire-board { grid-template-columns: repeat(6, 1fr); max-width: 1000px; }
}
@media (max-width: 600px) {
  .anglais-memoire-question { font-size: 1.5rem; }
}
</style>
