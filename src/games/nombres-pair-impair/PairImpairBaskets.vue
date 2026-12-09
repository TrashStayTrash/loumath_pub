<script setup lang="ts">
import { readText } from "../../helpers/readText";
import type { TextKey } from "../../locales/fr";
import type { Parity } from "./pairImpairExerciseGenerator";

interface BasketDescription { parity: Parity; labelKey: TextKey; hintKey: TextKey }
const baskets: BasketDescription[] = [
  { parity: "even", labelKey: "pairImpair.even", hintKey: "pairImpair.evenHint" },
  { parity: "odd", labelKey: "pairImpair.odd", hintKey: "pairImpair.oddHint" },
];

const props = defineProps<{
  cards: number[];
  placed: Record<number, Parity>;
}>();

const emit = defineEmits<{ choose: [parity: Parity]; drop: [parity: Parity]; takeBack: [card: number] }>();

function cardsIn(parity: Parity): number[] {
  return props.cards.filter((card) => props.placed[card] === parity);
}
</script>

<template>
  <div id="pair-impair-baskets" class="pair-impair-baskets">
    <div
      v-for="basket in baskets"
      :id="`pair-impair-basket-${basket.parity}`"
      :key="basket.parity"
      class="pair-impair-basket"
      :class="`pair-impair-basket-${basket.parity}`"
      role="button"
      tabindex="0"
      :aria-label="readText('pairImpair.basketLabel', { parity: readText(basket.labelKey) })"
      @click="emit('choose', basket.parity)"
      @keydown.enter.prevent="emit('choose', basket.parity)"
      @dragover.prevent
      @drop.prevent="emit('drop', basket.parity)"
    >
      <span class="pair-impair-basket-title">{{ readText(basket.labelKey) }}</span>
      <span class="pair-impair-basket-hint text-medium-emphasis">{{ readText(basket.hintKey) }}</span>
      <div class="pair-impair-placed">
        <button
          v-for="card in cardsIn(basket.parity)"
          :key="card"
          type="button"
          class="pair-impair-placed-card"
          :aria-label="readText('pairImpair.placedCardLabel', { number: card, parity: readText(basket.labelKey) })"
          @click.stop="emit('takeBack', card)"
        >
          {{ card }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pair-impair-baskets { display: grid; grid-template-columns: repeat(2, 1fr); gap: 32px; width: 100%; max-width: 1400px; }
.pair-impair-basket { display: flex; flex-direction: column; align-items: center; gap: 8px; min-height: 260px; padding: 20px; cursor: pointer; border-radius: 32px; border: 4px dashed; }
.pair-impair-basket-even { border-color: rgb(var(--v-theme-info)); background: rgba(var(--v-theme-info), 0.08); color: rgb(var(--v-theme-info)); }
.pair-impair-basket-odd { border-color: rgb(var(--v-theme-secondary)); background: rgba(var(--v-theme-secondary), 0.08); color: rgb(var(--v-theme-secondary)); }
.pair-impair-basket-title { font-size: 2.25rem; font-weight: 900; }
.pair-impair-basket-hint { font-size: 1.25rem; font-weight: 700; }
.pair-impair-placed { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.pair-impair-placed-card { min-width: 72px; min-height: 80px; padding: 0 12px; font-size: 2rem; font-weight: 900; border-radius: 20px; touch-action: manipulation; background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-nombres)); border: 3px solid rgba(var(--v-theme-nombres), 0.3); }
@media (max-width: 600px) {
  .pair-impair-baskets { gap: 12px; }
  .pair-impair-basket { min-height: 200px; padding: 12px; }
  .pair-impair-basket-title { font-size: 1.5rem; }
  .pair-impair-basket-hint { font-size: 1rem; }
}
</style>
