<script setup lang="ts">
import { readText } from "../../helpers/readText";
import type { PlusPetitGrandPile } from "./plusPetitGrandExerciseGenerator";

export interface PileChip {
  index: number;
  value: number;
}

defineProps<{
  pile: PlusPetitGrandPile;
  reference: number;
  chips: PileChip[];
  movable: boolean;
  selectedIndex: number | null;
}>();

const emit = defineEmits<{
  drop: [];
  tapChip: [index: number];
  startChipDrag: [index: number];
  endDrag: [];
}>();
</script>
<template>
  <div
    :id="`plus-petit-grand-pile-${pile}`"
    class="pg-pile"
    :class="`pg-pile-${pile}`"
    role="button"
    tabindex="0"
    @click="emit('drop')"
    @keydown.enter="emit('drop')"
    @dragover.prevent
    @drop.prevent="emit('drop')"
  >
    <p class="pg-pile-title">{{ readText(`plusPetitGrand.pile.${pile}`, { number: reference }) }}</p>
    <p v-if="chips.length === 0" class="pg-pile-empty">{{ readText("plusPetitGrand.pileEmpty") }}</p>
    <p v-else class="pg-pile-chips">
      <component
        :is="movable ? 'button' : 'span'"
        v-for="chip in chips"
        :id="`plus-petit-grand-chip-${chip.index}`"
        :key="chip.index"
        class="pg-chip"
        :class="{ 'pg-chip-movable': movable, 'pg-card-selected': selectedIndex === chip.index }"
        :draggable="movable"
        :aria-label="movable ? readText(selectedIndex === chip.index ? 'plusPetitGrand.cardSelectedLabel' : 'plusPetitGrand.chipLabel', { number: chip.value }) : undefined"
        @click.stop="movable && emit('tapChip', chip.index)"
        @dragstart="emit('startChipDrag', chip.index)"
        @dragend="emit('endDrag')"
      >{{ chip.value }}</component>
    </p>
    <p class="pg-pile-count">{{ readText("plusPetitGrand.pileCount", { count: chips.length }) }}</p>
  </div>
</template>
<style scoped>
.pg-pile { cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; width: 300px; min-height: 300px; padding: 16px; text-align: center; border-radius: 32px; border: 4px dashed currentColor; }
.pg-pile-smaller { color: rgb(var(--v-theme-info)); background: rgba(var(--v-theme-info), 0.1); }
.pg-pile-equal { color: rgb(var(--v-theme-success)); background: rgba(var(--v-theme-success), 0.1); }
.pg-pile-larger { color: rgb(var(--v-theme-secondary)); background: rgba(var(--v-theme-secondary), 0.1); }
.pg-pile-title { font-size: 1.5rem; font-weight: 800; }
.pg-pile-empty { font-size: 2rem; font-weight: 900; }
.pg-pile-chips { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
.pg-chip { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 2px 12px; font-size: 1.25rem; font-weight: 800; color: rgb(var(--v-theme-ink)); border-radius: 12px; background: rgb(var(--v-theme-surface)); }
.pg-chip-movable { cursor: grab; touch-action: manipulation; }
.pg-card-selected { outline: 4px solid rgb(var(--v-theme-secondary)); transform: translateY(-4px); }
.pg-pile-count { font-size: 1.25rem; font-weight: 700; color: rgb(var(--v-theme-ink)); }
@media (max-width: 600px) {
  .pg-pile { width: calc(50% - 8px); min-height: 160px; border-radius: 24px; }
  .pg-pile-title { font-size: 1.1rem; }
}
</style>
