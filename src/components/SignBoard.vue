<script setup lang="ts">
import { ref, watch } from "vue";
import type { ArithmeticOperator } from "../helpers/arithmeticHelper";
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";

const SIGN_BY_OPERATOR: Record<ArithmeticOperator, string> = { add: "+", subtract: "−", multiply: "×", divide: "÷" };

const props = defineProps<{
  idPrefix: string;
  firstTerm: number;
  secondTerm: number;
  /** Sign in the slot, or null while empty. */
  sign: ArithmeticOperator | null;
  /** Signs offered as tokens, in order. */
  operators: ArithmeticOperator[];
  /** The sign is given: no tokens, no dropping. */
  locked: boolean;
  /** Text of the answer box: the chosen number or "?". */
  resultText: string;
}>();

const emit = defineEmits<{ place: [sign: ArithmeticOperator]; remove: [] }>();

const selectedSign = ref<ArithmeticOperator | null>(null);
const draggedSign = ref<ArithmeticOperator | null>(null);

function signName(sign: ArithmeticOperator): string {
  return readText(`story.signName.${sign}` as TextKey);
}

function tapToken(sign: ArithmeticOperator): void {
  selectedSign.value = selectedSign.value === sign ? null : sign;
}

function tapSlot(): void {
  if (props.locked) return;
  if (selectedSign.value !== null) emit("place", selectedSign.value);
  else if (props.sign !== null) emit("remove");
  selectedSign.value = null;
}

function dropOnSlot(): void {
  if (!props.locked && draggedSign.value !== null) emit("place", draggedSign.value);
  draggedSign.value = null;
  selectedSign.value = null;
}

watch(() => [props.firstTerm, props.secondTerm], () => {
  selectedSign.value = null;
  draggedSign.value = null;
});
</script>

<template>
  <div :id="`${idPrefix}-board`" class="sign-board">
    <div class="sign-row">
      <span :id="`${idPrefix}-first`" class="sign-box sign-box-first">{{ firstTerm }}</span>
      <span v-if="locked" :id="`${idPrefix}-sign`" class="sign-fixed text-ink">{{ SIGN_BY_OPERATOR[sign ?? 'add'] }}</span>
      <button
        v-else
        :id="`${idPrefix}-sign-slot`"
        type="button"
        class="sign-box sign-box-slot"
        :class="{ 'sign-box-ready': selectedSign !== null }"
        :aria-label="sign === null ? readText('story.signSlotLabel') : readText('story.signSlotFilled', { sign: signName(sign) })"
        @click="tapSlot"
        @dragover.prevent
        @drop.prevent="dropOnSlot"
      >{{ sign === null ? "?" : SIGN_BY_OPERATOR[sign] }}</button>
      <span :id="`${idPrefix}-second`" class="sign-box sign-box-second">{{ secondTerm }}</span>
      <span class="sign-fixed text-ink">=</span>
      <span :id="`${idPrefix}-result`" class="sign-box sign-box-result" :aria-label="readText('story.resultSlotLabel')">{{ resultText }}</span>
    </div>
    <div v-if="!locked" :id="`${idPrefix}-tokens`" class="sign-tokens" role="group" :aria-label="readText('story.signTokensLabel')">
      <button
        v-for="operator in operators"
        :id="`${idPrefix}-token-${operator}`"
        :key="operator"
        type="button"
        class="sign-token"
        :class="{ 'sign-token-selected': selectedSign === operator }"
        draggable="true"
        :aria-pressed="selectedSign === operator"
        :aria-label="readText(selectedSign === operator ? 'story.signTokenSelectedLabel' : 'story.signTokenLabel', { sign: signName(operator) })"
        @click="tapToken(operator)"
        @dragstart="draggedSign = operator"
        @dragend="draggedSign = null"
      >{{ SIGN_BY_OPERATOR[operator] }}</button>
    </div>
  </div>
</template>

<style scoped>
.sign-board { display: flex; flex-direction: column; align-items: center; gap: 24px; }
.sign-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.sign-box { display: flex; align-items: center; justify-content: center; min-width: 112px; min-height: 128px; padding: 0 16px; font-size: 3.5rem; font-weight: 900; border-radius: 32px; border: 4px solid transparent; }
.sign-box-first { color: rgb(var(--v-theme-nombres)); background: rgba(var(--v-theme-nombres), 0.1); border-color: rgba(var(--v-theme-nombres), 0.4); }
.sign-box-second { color: rgb(var(--v-theme-info)); background: rgba(var(--v-theme-info), 0.1); border-color: rgba(var(--v-theme-info), 0.4); }
.sign-box-result, .sign-box-slot { color: rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); border: 4px dashed rgb(var(--v-theme-primary)); }
.sign-box-slot { cursor: pointer; touch-action: manipulation; }
.sign-box-ready { background: rgba(var(--v-theme-primary), 0.15); }
.sign-fixed { font-size: 3.5rem; font-weight: 900; }
.sign-tokens { display: flex; flex-wrap: wrap; justify-content: center; gap: 24px; }
.sign-token { min-width: 112px; min-height: 112px; font-size: 3.5rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.sign-token-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
@media (max-width: 600px) {
  .sign-row { gap: 8px; }
  .sign-box { min-width: 72px; min-height: 96px; font-size: 2.25rem; border-radius: 20px; }
  .sign-fixed { font-size: 2rem; }
  .sign-token { min-width: 80px; min-height: 80px; font-size: 2.25rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .sign-token-selected { transform: none; }
}
</style>
