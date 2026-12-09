<script setup lang="ts">
import { computed, ref, watch } from "vue";
import NumericAnswerInput from "./NumericAnswerInput.vue";
import { readText } from "../helpers/readText";
import type { ArithmeticKind, ArithmeticOperator, MissingPosition } from "../helpers/arithmeticHelper";
import type { TextKey } from "../locales/fr";
import type { CorrectionMode, GameAnswerEvent, GeneratedExercise } from "../types/game";
import type { HelpSettings } from "../types/settings";
import ArithmeticEquation from "./ArithmeticEquation.vue";

const TEXT_PREFIX_BY_OPERATOR: Record<ArithmeticOperator, string> = {
  add: "additions",
  subtract: "soustractions",
  multiply: "multiplications",
  divide: "divisions",
};
const OPERATORS_WITH_DOTS: ArithmeticOperator[] = ["add", "subtract"];
const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];
const MAXIMUM_DOTS_TOTAL = 10;

const props = defineProps<{
  /** Operation of the game, used when the exercise does not say its own (exercises saved before the crown mix). */
  operator: ArithmeticOperator;
  exercise: GeneratedExercise;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const selectedChoice = ref<number | null>(null);
const shownAnswer = ref<number | null>(null);
const showTryAgain = ref(false);

const statement = computed(() => props.exercise.statement);
const activeOperator = computed(() => (statement.value.operator as ArithmeticOperator | undefined) ?? props.operator);
const kind = computed(() => statement.value.kind as ArithmeticKind);
const firstTerm = computed(() => Number(statement.value.firstTerm));
const secondTerm = computed(() => Number(statement.value.secondTerm));
const total = computed(() => Number(statement.value.total));
const maximum = computed(() => Number(statement.value.maximum));
const choices = computed(() => (statement.value.choices ?? []) as number[]);
const missingPosition = computed(() => (kind.value === "missing" ? (statement.value.missingPosition as MissingPosition) : null));
const showDots = computed(() => props.aids.count_dots && OPERATORS_WITH_DOTS.includes(activeOperator.value) && kind.value === "choice" && Math.max(firstTerm.value, secondTerm.value, total.value) <= MAXIMUM_DOTS_TOTAL);
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_next_question" ? "feedback.next" : "feedback.verify"));
const questionSuffix = computed(() => (kind.value === "missing" ? "questionMissing" : "questionResult"));

function text(suffix: string, values: Record<string, string | number> = {}): string {
  return readText(`${TEXT_PREFIX_BY_OPERATOR[activeOperator.value]}.${suffix}` as TextKey, values);
}

function submitAnswer(value: number): void {
  const isRight = String(value) === props.exercise.rightAnswer;
  shownAnswer.value = isRight || showVerify.value ? value : null;
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: String(value), isRight });
}

function pickChoice(value: number): void {
  if (showVerify.value) {
    selectedChoice.value = selectedChoice.value === value ? null : value;
    shownAnswer.value = selectedChoice.value;
    return;
  }
  submitAnswer(value);
}

function verifyChoice(): void {
  if (selectedChoice.value !== null) submitAnswer(selectedChoice.value);
}

watch(() => props.exercise, () => {
  selectedChoice.value = null;
  shownAnswer.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="arithmetic-game" class="arithmetic-game">
    <h2 id="arithmetic-question" class="arithmetic-question text-ink">{{ text(questionSuffix) }}</h2>
    <ArithmeticEquation
      id-prefix="arithmetic"
      :operator="activeOperator"
      :dots-label="text('dotsLabel', { first: firstTerm, second: secondTerm })"
      :slot-label="text('slotLabel')"
      :first-term="firstTerm"
      :second-term="secondTerm"
      :total="total"
      :missing-position="missingPosition"
      :slot-value="kind === 'missing' ? null : shownAnswer"
      :show-dots="showDots"
    />
    <div v-if="kind === 'choice'" id="arithmetic-choices" class="arithmetic-choices" role="group" :aria-label="text('choicesLabel')">
      <button
        v-for="choice in choices"
        :id="`arithmetic-choice-${choice}`"
        :key="choice"
        type="button"
        class="arithmetic-choice"
        :class="{ 'arithmetic-choice-selected': selectedChoice === choice }"
        :aria-pressed="selectedChoice === choice"
        :aria-label="text(selectedChoice === choice ? 'choiceSelectedLabel' : 'choiceLabel', { number: choice })"
        @click="pickChoice(choice)"
      >
        {{ choice }}
      </button>
      <v-btn
        v-if="showVerify"
        id="arithmetic-verify"
        color="primary"
        size="x-large"
        rounded="xl"
        :disabled="selectedChoice === null"
        @click="verifyChoice"
      >
        {{ readText(verifyTextKey) }}
      </v-btn>
    </div>
    <NumericAnswerInput
      v-else
      id-prefix="arithmetic"
      :maximum="maximum"
      :label="text('typedLabel')"
      :submit-label="readText(verifyTextKey)"
      @submit="submitAnswer"
    />
    <p id="arithmetic-feedback" class="arithmetic-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
  </div>
</template>

<style scoped>
.arithmetic-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.arithmetic-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.arithmetic-choices { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.arithmetic-choice { min-width: 110px; min-height: 96px; padding: 0 16px; font-size: 2.5rem; font-weight: 900; border-radius: 28px; cursor: pointer; touch-action: manipulation; background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.arithmetic-choice-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.arithmetic-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .arithmetic-question { font-size: 1.5rem; }
  .arithmetic-choices { gap: 10px; }
  .arithmetic-choice { min-width: 80px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .arithmetic-choice-selected { transform: none; }
}
</style>
