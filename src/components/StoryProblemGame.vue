<script setup lang="ts">
import { computed, ref, watch } from "vue";
import type { ArithmeticOperator } from "../helpers/arithmeticHelper";
import { readText } from "../helpers/readText";
import { formatStoryAnswer } from "../helpers/storyExercise";
import type { CorrectionMode, GameAnswerEvent, GeneratedExercise } from "../types/game";
import SignBoard from "./SignBoard.vue";
import StoryCard from "./StoryCard.vue";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{ exercise: GeneratedExercise; correctionMode: CorrectionMode }>();
const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const statement = computed(() => props.exercise.statement);
const operation = computed(() => statement.value.operation as ArithmeticOperator);
const signOptions = computed(() => (statement.value.signOptions ?? ["add", "subtract"]) as ArithmeticOperator[]);
const signLocked = computed(() => statement.value.signShown === true);
const choices = computed(() => (statement.value.choices ?? []) as number[]);
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_next_question" ? "feedback.next" : "feedback.verify"));

const placedSign = ref<ArithmeticOperator | null>(null);
const selectedChoice = ref<number | null>(null);
const shownAnswer = ref<number | null>(null);
const showTryAgain = ref(false);

const shownSign = computed(() => (signLocked.value ? operation.value : placedSign.value));
const resultText = computed(() => (shownAnswer.value === null ? "?" : String(shownAnswer.value)));

function resetExercise(): void {
  placedSign.value = null;
  selectedChoice.value = null;
  shownAnswer.value = null;
  showTryAgain.value = false;
}

function placeSign(sign: ArithmeticOperator): void {
  if (!showVerify.value && sign !== operation.value) {
    showTryAgain.value = true;
    emit("answer", { givenAnswer: formatStoryAnswer(sign, ""), isRight: false });
    return;
  }
  placedSign.value = sign;
  showTryAgain.value = false;
}

function submitChoice(value: number): void {
  if (shownSign.value === null) return;
  const givenAnswer = formatStoryAnswer(shownSign.value, value);
  const isRight = givenAnswer === props.exercise.rightAnswer;
  shownAnswer.value = isRight || showVerify.value ? value : null;
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer, isRight });
}

function pickChoice(value: number): void {
  if (!showVerify.value) {
    submitChoice(value);
    return;
  }
  selectedChoice.value = selectedChoice.value === value ? null : value;
  shownAnswer.value = selectedChoice.value;
}

function verify(): void {
  if (selectedChoice.value !== null) submitChoice(selectedChoice.value);
}

watch(() => props.exercise, resetExercise);
</script>

<template>
  <div id="story-game" class="story-game">
    <h2 id="story-question" class="story-question text-ink">{{ readText(signLocked ? "story.question" : "story.questionSign") }}</h2>
    <StoryCard id-prefix="story" :story="String(statement.story)" :auto-read="statement.autoRead === true" />
    <SignBoard
      id-prefix="story"
      :first-term="Number(statement.firstTerm)"
      :second-term="Number(statement.secondTerm)"
      :sign="shownSign"
      :operators="signOptions"
      :locked="signLocked"
      :result-text="resultText"
      @place="placeSign"
      @remove="placedSign = null"
    />
    <div id="story-choices" class="story-choices" role="group" :aria-label="readText('story.choicesLabel')">
      <button
        v-for="choice in choices"
        :id="`story-choice-${choice}`"
        :key="choice"
        type="button"
        class="story-choice"
        :class="{ 'story-choice-selected': selectedChoice === choice }"
        :disabled="shownSign === null"
        :aria-pressed="selectedChoice === choice"
        :aria-label="readText(selectedChoice === choice ? 'story.choiceSelectedLabel' : 'story.choiceLabel', { number: choice })"
        @click="pickChoice(choice)"
      >{{ choice }}</button>
      <v-btn
        v-if="showVerify"
        id="story-verify"
        color="primary"
        size="x-large"
        rounded="xl"
        :disabled="selectedChoice === null || shownSign === null"
        @click="verify"
      >{{ readText(verifyTextKey) }}</v-btn>
    </div>
    <p id="story-feedback" class="story-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
  </div>
</template>

<style scoped>
.story-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.story-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.story-choices { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.story-choice { min-width: 110px; min-height: 96px; padding: 0 16px; font-size: 2.5rem; font-weight: 900; border-radius: 28px; cursor: pointer; touch-action: manipulation; background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-nombres)); border: 4px solid rgba(var(--v-theme-nombres), 0.3); }
.story-choice:disabled { opacity: 0.5; cursor: default; }
.story-choice-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.story-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .story-question { font-size: 1.5rem; }
  .story-choices { gap: 10px; }
  .story-choice { min-width: 80px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .story-choice-selected { transform: none; }
}
</style>
