<script setup lang="ts">
import { computed } from "vue";
import { readText } from "../../helpers/readText";
import { describePiece, formatMoney, isBill } from "./monnaieMoney";

const props = defineProps<{
  value: number;
  selected: boolean;
  compact: boolean;
  placed: boolean;
}>();

const piece = computed(() => describePiece(props.value));
const label = computed(() => {
  if (props.placed) return readText("monnaie.placedLabel", { piece: piece.value });
  return props.selected ? readText("monnaie.pieceSelectedLabel", { piece: piece.value }) : piece.value;
});
</script>

<template>
  <button
    type="button"
    class="money-piece"
    :class="[`money-piece-${value}`, { 'money-piece-bill': isBill(value), 'money-piece-selected': selected, 'money-piece-compact': compact }]"
    :aria-label="label"
    :aria-pressed="placed ? undefined : selected"
  >
    {{ formatMoney(value) }}
  </button>
</template>

<style scoped>
.money-piece { display: flex; align-items: center; justify-content: center; font-size: 16px; font-weight: 900; cursor: grab; touch-action: manipulation; user-select: none; border-radius: 50%; border: 0.25em solid rgb(var(--v-theme-ink-soft)); background: rgb(var(--v-theme-surface-variant)); color: rgb(var(--v-theme-ink)); box-shadow: 0 0.25em 0 rgba(var(--v-theme-ink), 0.25); transition: transform 0.15s; }
.money-piece-5 { width: 4.75em; height: 4.75em; }
.money-piece-10 { width: 4.5em; height: 4.5em; }
.money-piece-25 { width: 5.25em; height: 5.25em; }
.money-piece-100, .money-piece-200 { background: rgb(var(--v-theme-warning)); border-color: rgb(var(--v-theme-crown-ink)); color: rgb(var(--v-theme-on-warning)); }
.money-piece-100 { width: 5.75em; height: 5.75em; font-size: 17px; }
.money-piece-200 { width: 6.25em; height: 6.25em; font-size: 17px; border-style: double; border-width: 0.4em; }
.money-piece-bill { width: 9em; height: 4.75em; border-radius: 0.6em; border-color: rgb(var(--v-theme-info)); background: rgba(var(--v-theme-info), 0.18); color: rgb(var(--v-theme-ink)); font-size: 18px; }
.money-piece-compact { font-size: 13px; }
.money-piece-compact.money-piece-100, .money-piece-compact.money-piece-200 { font-size: 14px; }
.money-piece-compact.money-piece-bill { font-size: 14px; }
.money-piece-selected { border-color: rgb(var(--v-theme-primary)); transform: translateY(-8px); }
@media (max-width: 600px) {
  .money-piece { font-size: 14px; }
  .money-piece-compact { font-size: 12px; }
}
@media (prefers-reduced-motion: reduce) {
  .money-piece { transition: none; }
}
</style>
