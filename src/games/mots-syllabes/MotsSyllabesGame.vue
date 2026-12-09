<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../../helpers/readAloud";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import { SYLLABLE_SEPARATOR } from "./syllableGenerator";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const word = computed(() => String(props.exercise.statement.word));
const slotCount = computed(() => Number(props.exercise.statement.slots));
const tiles = computed(() => props.exercise.statement.tiles as string[]);
const showWord = computed(() => props.exercise.statement.showWord === true);
const expected = computed(() => props.exercise.rightAnswer.split(SYLLABLE_SEPARATOR));
/** Tile index placed in each slot, or null. */
const placed = ref<(number | null)[]>([]);
const selectedTile = ref<number | null>(null);
const draggedTile = ref<number | null>(null);
const showTryAgain = ref(false);
const isSpeaking = ref(false);
const hasVoice = canReadAloud();

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => placed.value.every((tile) => tile !== null));
const freeTiles = computed(() => tiles.value.map((syllable, index) => ({ syllable, index })).filter((tile) => !placed.value.includes(tile.index)));

function placedSyllable(slot: number): string | null {
  const tile = placed.value[slot];
  return tile === null || tile === undefined ? null : tiles.value[tile];
}

function listen(): void {
  isSpeaking.value = true;
  readAloud(word.value, () => { isSpeaking.value = false; });
}

function resetState(): void {
  placed.value = Array.from({ length: slotCount.value }, () => null);
  selectedTile.value = draggedTile.value = null;
  showTryAgain.value = isSpeaking.value = false;
  stopReadingAloud();
  if (hasVoice) listen();
}

function emitAnswer(isRight: boolean, given: (string | null)[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: given.join(SYLLABLE_SEPARATOR), isRight });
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
  const given = placed.value.map((_, slot) => placedSyllable(slot));
  emitAnswer(props.exercise.rightAnswer === given.join(SYLLABLE_SEPARATOR), given);
}

watch(() => props.exercise, resetState, { immediate: true });
onBeforeUnmount(stopReadingAloud);
</script>

<template>
  <div id="syllabes-game" class="syllabes-game">
    <h2 id="syllabes-question" class="syllabes-question text-ink">{{ readText(showWord ? "syllabes.questionShown" : "syllabes.questionHeard") }}</h2>
    <div class="syllabes-listen">
      <v-btn id="syllabes-listen" color="primary" icon="mdi-volume-high" size="x-large" :loading="isSpeaking" :disabled="!hasVoice" :aria-label="readText('syllabes.listen')" @click="listen" />
      <p v-if="showWord" id="syllabes-word" class="syllabes-word text-ink">{{ readText("syllabes.wordShown", { word }) }}</p>
      <p v-if="!hasVoice" id="syllabes-no-voice" class="text-medium-emphasis">{{ readText("syllabes.noVoice") }}</p>
    </div>
    <div id="syllabes-slots" class="syllabes-slots" role="group" :aria-label="readText('syllabes.slotsLabel')">
      <button
        v-for="(_, slot) in placed"
        :id="`syllabes-slot-${slot}`"
        :key="slot"
        type="button"
        class="syllabes-box syllabes-slot"
        :aria-label="placedSyllable(slot) === null ? readText('syllabes.slotLabel') : readText('syllabes.slotFilledLabel', { syllable: placedSyllable(slot) ?? '' })"
        @click="tapSlot(slot)"
        @dragover.prevent
        @drop.prevent="dropOnSlot(slot)"
      >
        {{ placedSyllable(slot) ?? "" }}
      </button>
    </div>
    <div id="syllabes-tiles" class="syllabes-tiles" role="group" :aria-label="readText('syllabes.tilesLabel')">
      <button
        v-for="tile in freeTiles"
        :id="`syllabes-tile-${tile.index}`"
        :key="tile.index"
        type="button"
        class="syllabes-box syllabes-tile"
        :class="{ 'syllabes-tile-selected': selectedTile === tile.index }"
        draggable="true"
        :aria-pressed="selectedTile === tile.index"
        :aria-label="readText(selectedTile === tile.index ? 'syllabes.tileSelectedLabel' : 'syllabes.tileLabel', { syllable: tile.syllable })"
        @click="tapTile(tile.index)"
        @dragstart="draggedTile = tile.index"
        @dragend="draggedTile = null"
      >
        {{ tile.syllable }}
      </button>
    </div>
    <p id="syllabes-feedback" class="syllabes-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="syllabes-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.syllabes-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.syllabes-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.syllabes-listen { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.syllabes-word { font-size: 1.5rem; font-weight: 800; }
.syllabes-slots, .syllabes-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.syllabes-slots { padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-mots), 0.08); }
.syllabes-box { min-width: 140px; min-height: 120px; padding: 0 20px; font-size: 3rem; font-weight: 900; border-radius: 28px; touch-action: manipulation; user-select: none; color: rgb(var(--v-theme-ink)); }
.syllabes-slot { border: 4px dashed rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); }
.syllabes-tile { cursor: grab; background: rgba(var(--v-theme-mots), 0.15); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.syllabes-tile-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.syllabes-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .syllabes-question { font-size: 1.5rem; }
  .syllabes-slots, .syllabes-tiles { gap: 10px; }
  .syllabes-box { min-width: 84px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .syllabes-tile { transition: none; }
}
</style>
