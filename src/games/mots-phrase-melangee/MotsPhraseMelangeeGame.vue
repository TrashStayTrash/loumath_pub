<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../../helpers/readAloud";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import { PHRASE_SEPARATOR } from "./phraseGenerator";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const tiles = computed(() => props.exercise.statement.tiles as string[]);
const placePunctuation = computed(() => props.exercise.statement.placePunctuation === true);
const fixedPunctuation = computed(() => String(props.exercise.statement.punctuation));
const slotCount = computed(() => Number(props.exercise.statement.wordCount) + (placePunctuation.value ? 1 : 0));
const expected = computed(() => props.exercise.rightAnswer.split(PHRASE_SEPARATOR));
/** Tile index placed in each slot, or null. */
const placed = ref<(number | null)[]>([]);
const selectedTile = ref<number | null>(null);
const draggedTile = ref<number | null>(null);
const showTryAgain = ref(false);
const isSpeaking = ref(false);
const hasVoice = canReadAloud();

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => !placed.value.includes(null));
const freeTiles = computed(() => tiles.value.map((text, index) => ({ text, index })).filter((tile) => !placed.value.includes(tile.index)));

function placedText(slot: number): string | null {
  const tile = placed.value[slot];
  return tile === null || tile === undefined ? null : tiles.value[tile];
}

function listen(): void {
  isSpeaking.value = true;
  readAloud(String(props.exercise.statement.sentence), () => { isSpeaking.value = false; });
}

function resetState(): void {
  placed.value = Array.from({ length: slotCount.value }, () => null);
  selectedTile.value = draggedTile.value = null;
  showTryAgain.value = isSpeaking.value = false;
  stopReadingAloud();
}

function emitAnswer(isRight: boolean, given: (string | null)[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: given.join(PHRASE_SEPARATOR), isRight });
}

function placeTile(slot: number, tile: number): void {
  const next = [...placed.value];
  next[slot] = tile;
  const given = next.map((index) => (index === null ? null : tiles.value[index]));
  if (!showVerify.value && tiles.value[tile] !== expected.value[slot]) {
    emitAnswer(false, given);
    return;
  }
  placed.value = next;
  if (!showVerify.value && !next.includes(null)) emitAnswer(true, given);
  else showTryAgain.value = false;
}

const tapTile = (tile: number): void => { selectedTile.value = selectedTile.value === tile ? null : tile; };

function tapSlot(slot: number): void {
  if (placed.value[slot] !== null) {
    placed.value = placed.value.map((tile, index) => (index === slot ? null : tile));
    return;
  }
  if (selectedTile.value === null) return;
  const tile = selectedTile.value;
  selectedTile.value = null;
  placeTile(slot, tile);
}

function dropOnSlot(slot: number): void {
  const tile = draggedTile.value;
  draggedTile.value = null;
  selectedTile.value = null;
  if (tile !== null && placed.value[slot] === null) placeTile(slot, tile);
}

function verify(): void {
  const given = placed.value.map((_, slot) => placedText(slot));
  emitAnswer(props.exercise.rightAnswer === given.join(PHRASE_SEPARATOR), given);
}

watch(() => props.exercise, resetState, { immediate: true });
onBeforeUnmount(stopReadingAloud);
</script>

<template>
  <div id="phrase-game" class="phrase-game">
    <h2 id="phrase-question" class="phrase-question text-ink">{{ readText(placePunctuation ? "phrase.questionPunctuation" : "phrase.question") }}</h2>
    <div class="phrase-listen">
      <v-btn id="phrase-listen" color="primary" icon="mdi-volume-high" size="x-large" :loading="isSpeaking" :disabled="!hasVoice" :aria-label="readText('phrase.listen')" @click="listen" />
      <p id="phrase-tip" class="phrase-tip text-medium-emphasis">{{ readText("phrase.tip") }}</p>
      <p v-if="!hasVoice" id="phrase-no-voice" class="text-medium-emphasis">{{ readText("phrase.noVoice") }}</p>
    </div>
    <div id="phrase-slots" class="phrase-slots" role="group" :aria-label="readText('phrase.slotsLabel')">
      <button
        v-for="(_, slot) in placed"
        :id="`phrase-slot-${slot}`"
        :key="slot"
        type="button"
        class="phrase-box phrase-slot"
        :aria-label="placedText(slot) === null ? readText('phrase.slotLabel', { position: slot + 1 }) : readText('phrase.slotFilledLabel', { position: slot + 1, word: placedText(slot) ?? '' })"
        @click="tapSlot(slot)"
        @dragover.prevent
        @drop.prevent="dropOnSlot(slot)"
      >
        {{ placedText(slot) ?? "" }}
      </button>
      <span v-if="!placePunctuation" id="phrase-fixed-punctuation" class="phrase-box phrase-fixed" :aria-label="readText('phrase.fixedPunctuationLabel', { punctuation: fixedPunctuation })">{{ fixedPunctuation }}</span>
    </div>
    <div id="phrase-tiles" class="phrase-tiles" role="group" :aria-label="readText('phrase.tilesLabel')">
      <button
        v-for="tile in freeTiles"
        :id="`phrase-tile-${tile.index}`"
        :key="tile.index"
        type="button"
        class="phrase-box phrase-tile"
        :class="{ 'phrase-tile-selected': selectedTile === tile.index }"
        draggable="true"
        :aria-pressed="selectedTile === tile.index"
        :aria-label="readText(selectedTile === tile.index ? 'phrase.tileSelectedLabel' : 'phrase.tileLabel', { word: tile.text })"
        @click="tapTile(tile.index)"
        @dragstart="draggedTile = tile.index"
        @dragend="draggedTile = null"
      >
        {{ tile.text }}
      </button>
    </div>
    <p id="phrase-feedback" class="phrase-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="phrase-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.phrase-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.phrase-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.phrase-listen { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.phrase-tip { font-size: 1.25rem; font-weight: 700; }
.phrase-slots, .phrase-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.phrase-slots { padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-mots), 0.08); }
.phrase-box { display: inline-flex; align-items: center; justify-content: center; min-width: 120px; min-height: 96px; padding: 0 20px; font-size: 2.25rem; font-weight: 800; border-radius: 28px; touch-action: manipulation; user-select: none; color: rgb(var(--v-theme-ink)); }
.phrase-slot { min-width: 160px; border: 4px dashed rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); }
.phrase-fixed { min-width: 72px; background: rgba(var(--v-theme-mots), 0.15); }
.phrase-tile { cursor: grab; background: rgba(var(--v-theme-mots), 0.15); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.phrase-tile-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.phrase-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .phrase-question { font-size: 1.5rem; }
  .phrase-slots, .phrase-tiles { gap: 10px; padding: 12px; }
  .phrase-box { min-width: 80px; min-height: 72px; padding: 0 12px; font-size: 1.5rem; border-radius: 20px; }
  .phrase-slot { min-width: 100px; }
  .phrase-fixed { min-width: 48px; }
}
@media (prefers-reduced-motion: reduce) {
  .phrase-tile { transition: none; }
}
</style>
