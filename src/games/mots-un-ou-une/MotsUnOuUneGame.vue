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

const word = computed(() => String(props.exercise.statement.word));
const tiles = computed(() => props.exercise.statement.tiles as string[]);
const isDefinite = computed(() => props.exercise.statement.definite === true);
const placed = ref<string | null>(null);
const selectedTile = ref<string | null>(null);
const draggedTile = ref<string | null>(null);
const showTryAgain = ref(false);

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const freeTiles = computed(() => tiles.value.filter((article) => article !== placed.value));

function resetState(): void {
  placed.value = selectedTile.value = draggedTile.value = null;
  showTryAgain.value = false;
}

function emitAnswer(isRight: boolean, given: string): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: given, isRight });
}

function placeTile(article: string): void {
  if (!showVerify.value) {
    emitAnswer(article === props.exercise.rightAnswer, article);
    if (article !== props.exercise.rightAnswer) return;
  }
  placed.value = article;
}

const tapTile = (article: string): void => { selectedTile.value = selectedTile.value === article ? null : article; };

function tapSlot(): void {
  if (placed.value !== null) {
    placed.value = null;
    return;
  }
  if (selectedTile.value === null) return;
  const article = selectedTile.value;
  selectedTile.value = null;
  placeTile(article);
}

function dropOnSlot(): void {
  const article = draggedTile.value;
  draggedTile.value = selectedTile.value = null;
  if (article !== null && placed.value === null) placeTile(article);
}

function verify(): void {
  if (placed.value !== null) emitAnswer(placed.value === props.exercise.rightAnswer, placed.value);
}

watch(() => props.exercise, resetState, { immediate: true });
</script>

<template>
  <div id="unouune-game" class="unouune-game">
    <h2 id="unouune-question" class="unouune-question text-ink">{{ readText(isDefinite ? "unOuUne.question.definite" : "unOuUne.question.indefinite") }}</h2>
    <div class="unouune-sentence">
      <button
        id="unouune-slot"
        type="button"
        class="unouune-box unouune-slot"
        :aria-label="placed === null ? readText('unOuUne.slotLabel', { word }) : readText('unOuUne.slotFilledLabel', { article: placed })"
        @click="tapSlot"
        @dragover.prevent
        @drop.prevent="dropOnSlot"
      >
        {{ placed ?? "?" }}
      </button>
      <p id="unouune-word" class="unouune-word text-ink">{{ word }}</p>
    </div>
    <div id="unouune-tiles" class="unouune-tiles" role="group" :aria-label="readText('unOuUne.tilesLabel')">
      <button
        v-for="article in freeTiles"
        :id="`unouune-tile-${article}`"
        :key="article"
        type="button"
        class="unouune-box unouune-tile"
        :class="{ 'unouune-tile-selected': selectedTile === article }"
        draggable="true"
        :aria-pressed="selectedTile === article"
        :aria-label="readText(selectedTile === article ? 'unOuUne.tileSelectedLabel' : 'unOuUne.tileLabel', { article })"
        @click="tapTile(article)"
        @dragstart="draggedTile = article"
        @dragend="draggedTile = null"
      >
        {{ article }}
      </button>
    </div>
    <p id="unouune-feedback" class="unouune-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="unouune-verify" color="primary" size="x-large" rounded="xl" :disabled="placed === null" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.unouune-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.unouune-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.unouune-sentence { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 20px; padding: 24px 40px; border-radius: 32px; background: rgba(var(--v-theme-mots), 0.08); }
.unouune-word { font-size: 4rem; font-weight: 900; }
.unouune-tiles { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.unouune-box { min-width: 140px; min-height: 120px; padding: 0 20px; font-size: 3rem; font-weight: 900; border-radius: 28px; touch-action: manipulation; user-select: none; color: rgb(var(--v-theme-ink)); }
.unouune-slot { border: 4px dashed rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); }
.unouune-tile { cursor: grab; background: rgba(var(--v-theme-mots), 0.15); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.unouune-tile-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.unouune-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .unouune-question { font-size: 1.5rem; }
  .unouune-sentence { padding: 16px 20px; gap: 10px; }
  .unouune-word { font-size: 2.5rem; }
  .unouune-tiles { gap: 10px; }
  .unouune-box { min-width: 84px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .unouune-tile { transition: none; }
}
</style>
