<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import { ANSWER_SEPARATOR, pileFor, type PlusPetitGrandPile as PileName } from "./plusPetitGrandExerciseGenerator";
import PlusPetitGrandPile, { type PileChip } from "./PlusPetitGrandPile.vue";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];
const CENTER_POSITION = 4;
const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();
const flipped = ref<boolean[]>([]);
const placements = ref<(PileName | null)[]>([]);
const selectedIndex = ref<number | null>(null);
const draggedIndex = ref<number | null>(null);
const showTryAgain = ref(false);
const reference = computed(() => Number(props.exercise.statement.reference));
const cards = computed(() => props.exercise.statement.cards as number[]);
const piles = computed<PileName[]>(() => (props.exercise.statement.hasEqualPile ? ["smaller", "larger", "equal"] : ["smaller", "larger"]));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const allPlaced = computed(() => placements.value.every((pile) => pile !== null));
const cells = computed(() => Array.from({ length: cards.value.length + 1 }, (_, position) =>
  position === CENTER_POSITION ? null : position - Number(position > CENTER_POSITION)));

function chipsIn(pile: PileName): PileChip[] {
  return cards.value.map((value, index) => ({ index, value })).filter((chip) => placements.value[chip.index] === pile);
}

function resetFromExercise(): void {
  flipped.value = cards.value.map(() => false);
  placements.value = cards.value.map(() => null);
  selectedIndex.value = null;
  draggedIndex.value = null;
  showTryAgain.value = false;
}

function tapCard(index: number): void {
  if (placements.value[index] !== null) return;
  flipped.value[index] = true;
  selectedIndex.value = selectedIndex.value === index ? null : index;
}

function startDrag(index: number): void {
  flipped.value[index] = true;
  draggedIndex.value = index;
}

function tapChip(index: number): void {
  const pickedIndex = selectedIndex.value;
  if (pickedIndex !== null && pickedIndex !== index) {
    placeCard(pickedIndex, placements.value[index] as PileName);
    return;
  }
  selectedIndex.value = pickedIndex === index ? null : index;
}

function verify(): void {
  const givenAnswer = placements.value.join(ANSWER_SEPARATOR);
  emit("answer", { givenAnswer, isRight: givenAnswer === props.exercise.rightAnswer });
}

function placeCard(index: number, pile: PileName): void {
  selectedIndex.value = null;
  draggedIndex.value = null;
  if (placements.value[index] !== null && !showVerify.value) return;
  if (showVerify.value) {
    placements.value[index] = pile;
    return;
  }
  if (pile !== pileFor(cards.value[index], reference.value)) {
    showTryAgain.value = true;
    emit("answer", { givenAnswer: pile, isRight: false });
    return;
  }
  showTryAgain.value = false;
  placements.value[index] = pile;
  if (allPlaced.value) verify();
}

function dropOnPile(pile: PileName): void {
  const index = draggedIndex.value ?? selectedIndex.value;
  if (index !== null) placeCard(index, pile);
}

watch(() => props.exercise, resetFromExercise, { immediate: true });
</script>
<template>
  <div id="plus-petit-grand-game" class="pg-game">
    <h2 id="plus-petit-grand-question" class="pg-question text-ink">{{ readText("plusPetitGrand.question") }}</h2>
    <div class="pg-board">
      <PlusPetitGrandPile
        v-for="pile in piles"
        :key="pile"
        :pile="pile"
        :reference="reference"
        :chips="chipsIn(pile)"
        :movable="showVerify"
        :selected-index="selectedIndex"
        @drop="dropOnPile(pile)"
        @tap-chip="tapChip"
        @start-chip-drag="startDrag"
        @end-drag="draggedIndex = null"
      />
      <div id="plus-petit-grand-cards" class="pg-cards" role="group">
        <template v-for="(cardIndex, position) in cells" :key="position">
          <div
            v-if="cardIndex === null"
            id="plus-petit-grand-reference"
            class="pg-card pg-card-reference"
            :aria-label="readText('plusPetitGrand.referenceLabel', { number: reference })"
          >
            {{ reference }}
          </div>
          <button
            v-else
            :id="`plus-petit-grand-card-${cardIndex}`"
            type="button"
            class="pg-card"
            :class="{
              'pg-card-hidden': !flipped[cardIndex],
              'pg-card-selected': selectedIndex === cardIndex,
              'pg-card-placed': placements[cardIndex] !== null,
            }"
            :draggable="placements[cardIndex] === null"
            :aria-label="flipped[cardIndex]
              ? readText(selectedIndex === cardIndex ? 'plusPetitGrand.cardSelectedLabel' : 'plusPetitGrand.cardLabel', { number: cards[cardIndex] })
              : readText('plusPetitGrand.hiddenCardLabel')"
            @click="tapCard(cardIndex)"
            @dragstart="startDrag(cardIndex)"
            @dragend="draggedIndex = null"
          >
            {{ flipped[cardIndex] ? cards[cardIndex] : "?" }}
          </button>
        </template>
      </div>
    </div>
    <v-btn v-if="showVerify" id="plus-petit-grand-verify" color="primary" size="x-large" rounded="xl" :disabled="!allPlaced" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
    <p id="plus-petit-grand-feedback" class="pg-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
  </div>
</template>
<style scoped>
.pg-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.pg-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.pg-board { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 32px; width: 100%; max-width: 1400px; }
.pg-cards { display: grid; grid-template-columns: repeat(3, minmax(72px, 168px)); gap: 16px; }
.pg-card { display: flex; align-items: center; justify-content: center; aspect-ratio: 1; min-height: 72px; font-size: 3rem; font-weight: 900; border-radius: 24px; border: 0; color: rgb(var(--v-theme-on-primary)); background: rgb(var(--v-theme-primary)); touch-action: manipulation; user-select: none; }
.pg-card-hidden { cursor: pointer; background: repeating-linear-gradient(45deg, rgb(var(--v-theme-primary)), rgb(var(--v-theme-primary)) 12px, rgba(var(--v-theme-primary), 0.8) 12px, rgba(var(--v-theme-primary), 0.8) 24px); }
.pg-card-placed { visibility: hidden; }
.pg-card-selected { outline: 6px solid rgb(var(--v-theme-secondary)); transform: translateY(-6px); }
.pg-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .pg-question { font-size: 1.5rem; }
  .pg-board { gap: 16px; }
  .pg-cards { grid-template-columns: repeat(3, minmax(64px, 1fr)); gap: 10px; width: 100%; order: -1; }
  .pg-card { font-size: 2rem; border-radius: 18px; }
}
</style>
