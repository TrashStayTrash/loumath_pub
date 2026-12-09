<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../../helpers/readAloud";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";

const LETTER_SEPARATOR = ",";
const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const word = computed(() => props.exercise.statement.word as string);
const letters = computed(() => props.exercise.statement.letters as string[]);
const gaps = computed(() => props.exercise.statement.gaps as number[]);
const tiles = computed(() => props.exercise.statement.tiles as string[]);
const expected = computed(() => props.exercise.rightAnswer.split(LETTER_SEPARATOR));
/** Tile index placed in each gap, or null. */
const placed = ref<(number | null)[]>([]);
const selectedTile = ref<number | null>(null);
const draggedTile = ref<number | null>(null);
const showTryAgain = ref(false), isSpeaking = ref(false);
const hasVoice = canReadAloud();

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => placed.value.every((tile) => tile !== null));
const freeTiles = computed(() => tiles.value.map((letter, index) => ({ letter, index })).filter((tile) => !placed.value.includes(tile.index)));

const gapNumber = (position: number): number => gaps.value.indexOf(position);

function placedLetter(slot: number): string | null {
  const tile = placed.value[slot];
  return tile === null || tile === undefined ? null : tiles.value[tile];
}

function listen(): void {
  isSpeaking.value = true;
  readAloud(word.value, () => { isSpeaking.value = false; });
}

function resetState(): void {
  placed.value = gaps.value.map(() => null);
  selectedTile.value = draggedTile.value = null;
  showTryAgain.value = isSpeaking.value = false;
  stopReadingAloud();
}

function emitAnswer(isRight: boolean, givenLetters: (string | null)[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: givenLetters.join(LETTER_SEPARATOR), isRight });
}

function placeTile(slot: number, tile: number): void {
  const next = [...placed.value];
  next[slot] = tile;
  const givenLetters = next.map((index) => (index === null ? null : tiles.value[index]));
  if (!showVerify.value && tiles.value[tile] !== expected.value[slot]) {
    emitAnswer(false, givenLetters);
    return;
  }
  placed.value = next;
  if (!showVerify.value && !next.includes(null)) emitAnswer(true, givenLetters);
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
  const givenLetters = placed.value.map((_, slot) => placedLetter(slot));
  emitAnswer(props.exercise.rightAnswer === givenLetters.join(LETTER_SEPARATOR), givenLetters);
}

watch(() => props.exercise, resetState, { immediate: true });
onBeforeUnmount(stopReadingAloud);
</script>

<template>
  <div id="mots-manquantes-game" class="manquantes-game">
    <h2 id="mots-manquantes-question" class="manquantes-question text-ink">{{ readText("motsLettresManquantes.question") }}</h2>
    <div class="manquantes-listen">
      <v-btn id="mots-manquantes-listen" color="primary" icon="mdi-volume-high" size="x-large" :loading="isSpeaking" :disabled="!hasVoice" :aria-label="readText('motsLettresManquantes.listen')" @click="listen" />
      <p v-if="!hasVoice" id="mots-manquantes-no-voice" class="text-medium-emphasis">{{ readText("motsLettresManquantes.noVoice") }}</p>
    </div>
    <div id="mots-manquantes-word" class="manquantes-word" role="group" :aria-label="readText('motsLettresManquantes.wordLabel')">
      <template v-for="(letter, position) in letters" :key="position">
        <button
          v-if="gapNumber(position) !== -1"
          :id="`mots-manquantes-slot-${gapNumber(position)}`"
          type="button"
          class="manquantes-box manquantes-slot"
          :class="{ 'manquantes-slot-filled': placed[gapNumber(position)] !== null }"
          :aria-label="placedLetter(gapNumber(position)) === null ? readText('motsLettresManquantes.slotLabel') : readText('motsLettresManquantes.slotFilledLabel', { letter: placedLetter(gapNumber(position)) ?? '' })"
          @click="tapSlot(gapNumber(position))"
          @dragover.prevent
          @drop.prevent="dropOnSlot(gapNumber(position))"
        >
          {{ placedLetter(gapNumber(position)) ?? "" }}
        </button>
        <div v-else class="manquantes-box manquantes-letter" :aria-label="readText('motsLettresManquantes.letterLabel', { letter })">{{ letter }}</div>
      </template>
    </div>
    <div id="mots-manquantes-tiles" class="manquantes-tiles" role="group" :aria-label="readText('motsLettresManquantes.tilesLabel')">
      <button
        v-for="tile in freeTiles"
        :id="`mots-manquantes-tile-${tile.index}`"
        :key="tile.index"
        type="button"
        class="manquantes-tile"
        :class="{ 'manquantes-tile-selected': selectedTile === tile.index }"
        draggable="true"
        :aria-pressed="selectedTile === tile.index"
        :aria-label="readText(selectedTile === tile.index ? 'motsLettresManquantes.tileSelectedLabel' : 'motsLettresManquantes.tileLabel', { letter: tile.letter })"
        @click="tapTile(tile.index)"
        @dragstart="draggedTile = tile.index"
        @dragend="draggedTile = null"
      >
        {{ tile.letter }}
      </button>
    </div>
    <p id="mots-manquantes-feedback" class="manquantes-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="mots-manquantes-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.manquantes-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.manquantes-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.manquantes-listen { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.manquantes-word { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-mots), 0.08); }
.manquantes-box { display: flex; align-items: center; justify-content: center; min-width: 88px; min-height: 120px; font-size: 3.5rem; font-weight: 900; border-radius: 24px; }
.manquantes-letter { background: rgba(var(--v-theme-mots), 0.15); color: rgb(var(--v-theme-ink)); }
.manquantes-slot { touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-ink)); }
.manquantes-slot-filled { border-style: solid; }
.manquantes-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.manquantes-tile { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-mots), 0.15); color: rgb(var(--v-theme-ink)); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.manquantes-tile-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.manquantes-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .manquantes-question { font-size: 1.5rem; }
  .manquantes-word { gap: 6px; padding: 12px; }
  .manquantes-box { min-width: 44px; min-height: 76px; font-size: 2rem; border-radius: 14px; }
  .manquantes-tiles { gap: 10px; }
  .manquantes-tile { min-width: 64px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) { .manquantes-tile { transition: none; } }
</style>
