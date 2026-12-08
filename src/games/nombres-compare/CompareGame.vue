<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import type { CompareSign } from "./compareExerciseGenerator";

const MAXIMUM_DOTS = 50;
const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const signs = [
  { id: "compare-sign-greater", symbol: ">", label: "compare.greater" },
  { id: "compare-sign-less", symbol: "<", label: "compare.less" },
  { id: "compare-sign-equal", symbol: "=", label: "compare.equal" },
] as const;

const selectedSign = ref<CompareSign | null>(null);
const showTryAgain = ref(false);

const leftNumber = computed(() => Number(props.exercise.statement.left));
const rightNumber = computed(() => Number(props.exercise.statement.right));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const showDots = computed(() => props.aids.count_dots);

function dotsFor(count: number): number {
  return count <= MAXIMUM_DOTS ? count : 0;
}

function emitAnswer(sign: CompareSign): void {
  const isRight = sign === props.exercise.rightAnswer;
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: sign, isRight });
}

function chooseSign(sign: CompareSign): void {
  selectedSign.value = sign;
  if (!showVerify.value) emitAnswer(sign);
}

function confirmChoice(): void {
  if (selectedSign.value !== null) emitAnswer(selectedSign.value);
}

watch(() => props.exercise, () => {
  selectedSign.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="compare-game" class="compare-game">
    <h2 id="compare-question" class="compare-question text-ink">{{ readText("compare.question") }}</h2>
    <div class="compare-row">
      <div id="compare-left" class="compare-number compare-left">
        <span class="compare-value">{{ leftNumber }}</span>
        <div v-if="showDots" id="compare-left-dots" class="compare-dots" :aria-label="readText('compare.dotsLabel', { count: leftNumber })">
          <span v-for="dot in dotsFor(leftNumber)" :key="dot" class="compare-dot" />
        </div>
      </div>
      <div id="compare-signs" class="compare-signs">
        <v-btn
          v-for="sign in signs"
          :id="sign.id"
          :key="sign.id"
          class="compare-sign"
          :color="selectedSign === sign.symbol ? 'primary' : 'surface'"
          size="x-large"
          :aria-label="readText(sign.label)"
          @click="chooseSign(sign.symbol)"
        >
          {{ sign.symbol }}
        </v-btn>
      </div>
      <div id="compare-right" class="compare-number compare-right">
        <span class="compare-value">{{ rightNumber }}</span>
        <div v-if="showDots" id="compare-right-dots" class="compare-dots" :aria-label="readText('compare.dotsLabel', { count: rightNumber })">
          <span v-for="dot in dotsFor(rightNumber)" :key="dot" class="compare-dot" />
        </div>
      </div>
    </div>
    <p v-if="showTryAgain" id="compare-feedback" class="compare-feedback text-primary">{{ readText("feedback.tryAgain") }}</p>
    <v-btn
      v-if="showVerify"
      id="compare-verify"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="selectedSign === null"
      @click="confirmChoice"
    >
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.compare-game { display: flex; flex-direction: column; align-items: center; gap: 32px; width: 100%; }
.compare-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.compare-row { display: flex; align-items: center; justify-content: center; gap: 32px; width: 100%; }
.compare-number { flex: 0 1 200px; min-height: 240px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; border-radius: 32px; border: 4px solid; }
.compare-left { border-color: rgb(var(--v-theme-nombres)); color: rgb(var(--v-theme-nombres)); background: rgba(var(--v-theme-nombres), 0.1); }
.compare-right { border-color: rgb(var(--v-theme-lettres)); color: rgb(var(--v-theme-lettres)); background: rgba(var(--v-theme-lettres), 0.1); }
.compare-value { font-size: 5rem; font-weight: 900; line-height: 1; }
.compare-dots { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; min-height: 24px; }
.compare-dot { width: 14px; height: 14px; border-radius: 50%; background: currentColor; }
.compare-feedback { font-size: 1.5rem; font-weight: 800; }
.compare-signs { display: flex; flex-direction: column; gap: 16px; }
.compare-sign { min-width: 88px; min-height: 72px; font-size: 2.25rem; font-weight: 900; border-radius: 24px; }
@media (max-width: 600px) {
  .compare-question { font-size: 1.5rem; }
  .compare-row { gap: 12px; }
  .compare-number { min-height: 160px; border-radius: 24px; }
  .compare-value { font-size: 3rem; }
  .compare-sign { min-width: 64px; min-height: 64px; }
}
</style>
