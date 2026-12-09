<script setup lang="ts">
import { computed } from "vue";
import type { ArithmeticOperator, MissingPosition } from "../helpers/arithmeticHelper";

const props = defineProps<{
  idPrefix: string;
  operator: ArithmeticOperator;
  firstTerm: number;
  secondTerm: number;
  /** Result of the operation: the sum, or the difference. */
  total: number;
  missingPosition: MissingPosition | null;
  slotValue: number | null;
  showDots: boolean;
  dotsLabel: string;
  slotLabel: string;
}>();

const SIGN_BY_OPERATOR: Record<ArithmeticOperator, string> = { add: "+", subtract: "−", multiply: "×", divide: "÷" };

const slotText = computed(() => props.slotValue ?? "?");
const firstText = computed(() => (props.missingPosition === "first" ? slotText.value : props.firstTerm));
const secondText = computed(() => (props.missingPosition === "second" ? slotText.value : props.secondTerm));
const totalText = computed(() => (props.missingPosition === null ? slotText.value : props.total));
const keptDotCount = computed(() => (props.operator === "add" ? props.firstTerm : props.total));
</script>

<template>
  <div :id="`${idPrefix}-equation`" class="arithmetic-equation">
    <div class="arithmetic-row">
      <span
        :id="`${idPrefix}-first`"
        class="arithmetic-box arithmetic-box-first"
        :class="{ 'arithmetic-box-slot': missingPosition === 'first' }"
      >{{ firstText }}</span>
      <span class="arithmetic-sign text-ink">{{ SIGN_BY_OPERATOR[operator] }}</span>
      <span
        :id="`${idPrefix}-second`"
        class="arithmetic-box arithmetic-box-second"
        :class="{ 'arithmetic-box-slot': missingPosition === 'second' }"
      >{{ secondText }}</span>
      <span class="arithmetic-sign text-ink">=</span>
      <span
        :id="`${idPrefix}-result`"
        class="arithmetic-box arithmetic-box-result"
        :class="{ 'arithmetic-box-slot': missingPosition === null }"
        :aria-label="missingPosition === null ? slotLabel : undefined"
      >{{ totalText }}</span>
    </div>
    <div v-if="showDots" :id="`${idPrefix}-dots`" class="arithmetic-dots" role="img" :aria-label="dotsLabel">
      <span v-for="index in keptDotCount" :key="`kept-${index}`" class="arithmetic-dot arithmetic-dot-first" />
      <span v-if="operator === 'add'" class="arithmetic-dots-gap" />
      <span
        v-for="index in secondTerm"
        :key="`second-${index}`"
        class="arithmetic-dot"
        :class="operator === 'add' ? 'arithmetic-dot-second' : 'arithmetic-dot-crossed'"
      />
    </div>
  </div>
</template>

<style scoped>
.arithmetic-equation { display: flex; flex-direction: column; align-items: center; gap: 24px; }
.arithmetic-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.arithmetic-box { display: flex; align-items: center; justify-content: center; min-width: 120px; min-height: 144px; padding: 0 16px; font-size: 4rem; font-weight: 900; border-radius: 32px; border: 4px solid transparent; }
.arithmetic-box-first { color: rgb(var(--v-theme-nombres)); background: rgba(var(--v-theme-nombres), 0.1); border-color: rgba(var(--v-theme-nombres), 0.4); }
.arithmetic-box-second { color: rgb(var(--v-theme-info)); background: rgba(var(--v-theme-info), 0.1); border-color: rgba(var(--v-theme-info), 0.4); }
.arithmetic-box-result { color: rgb(var(--v-theme-nombres)); background: rgb(var(--v-theme-surface)); }
.arithmetic-box-slot { border: 4px dashed rgb(var(--v-theme-primary)); color: rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); }
.arithmetic-sign { font-size: 3.5rem; font-weight: 900; }
.arithmetic-dots { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 12px; max-width: 100%; }
.arithmetic-dot { width: 40px; height: 40px; border-radius: 50%; }
.arithmetic-dot-first { background: rgb(var(--v-theme-nombres)); }
.arithmetic-dot-second { background: rgb(var(--v-theme-info)); }
.arithmetic-dot-crossed { border: 4px dashed rgb(var(--v-theme-nombres)); }
.arithmetic-dots-gap { width: 24px; }
@media (max-width: 600px) {
  .arithmetic-box { min-width: 72px; min-height: 96px; font-size: 2.25rem; border-radius: 20px; }
  .arithmetic-sign { font-size: 2rem; }
  .arithmetic-row { gap: 8px; }
  .arithmetic-dot { width: 28px; height: 28px; }
}
</style>
