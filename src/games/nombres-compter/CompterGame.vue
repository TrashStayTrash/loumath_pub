<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import type { CompterKind, CompterLayout } from "./compterExerciseGenerator";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];
const GROUP_SIZE = 5;
const TEN = 10;
const SYMBOLS: Record<CompterKind, string> = { star: "★", heart: "♥" };
const MIX_STEP = 7;
const MIX_MODULUS = 11;
const SCATTER_STEP = 37;
const SCATTER_RANGE = 24;
const SCATTER_HALF = 12;
const ROTATION_RANGE = 40;

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const selectedChoice = ref<number | null>(null);
const showTryAgain = ref(false);

const count = computed(() => Number(props.exercise.statement.count));
const otherCount = computed(() => Number(props.exercise.statement.otherCount));
const kind = computed(() => props.exercise.statement.kind as CompterKind);
const layout = computed(() => props.exercise.statement.layout as CompterLayout);
const choices = computed(() => props.exercise.statement.choices as number[]);
const questionKey = computed(() => (kind.value === "star" ? "compter.question.star" : "compter.question.heart"));
const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isScattered = computed(() => layout.value === "scattered" || layout.value === "mixed");

const objects = computed(() => {
  const otherKind: CompterKind = kind.value === "star" ? "heart" : "star";
  const items = [
    ...Array.from({ length: count.value }, () => SYMBOLS[kind.value]),
    ...Array.from({ length: otherCount.value }, () => SYMBOLS[otherKind]),
  ];
  if (layout.value !== "mixed") return items;
  return items
    .map((symbol, index) => ({ symbol, order: (index * MIX_STEP) % MIX_MODULUS }))
    .sort((first, second) => first.order - second.order)
    .map((entry) => entry.symbol);
});

const groups = computed(() => {
  const size = layout.value === "tens" ? TEN : GROUP_SIZE;
  const result: string[][] = [];
  for (let start = 0; start < objects.value.length; start += size) result.push(objects.value.slice(start, start + size));
  return result;
});

function scatterStyle(index: number): { transform: string } {
  const shift = (index * SCATTER_STEP) % SCATTER_RANGE - SCATTER_HALF;
  const rotation = (index * SCATTER_STEP) % ROTATION_RANGE - ROTATION_RANGE / 2;
  return { transform: `translate(${shift}px, ${-shift}px) rotate(${rotation}deg)` };
}

function emitAnswer(choice: number): void {
  const isRight = String(choice) === props.exercise.rightAnswer;
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: String(choice), isRight });
}

function chooseNumber(choice: number): void {
  selectedChoice.value = choice;
  if (!showVerify.value) emitAnswer(choice);
}

function confirmChoice(): void {
  if (selectedChoice.value !== null) emitAnswer(selectedChoice.value);
}

watch(() => props.exercise, () => {
  selectedChoice.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="compter-game" class="compter-game">
    <h2 id="compter-question" class="compter-question text-ink">{{ readText(questionKey) }}</h2>
    <div id="compter-objects" class="compter-objects" :aria-label="readText('compter.objectsLabel')">
      <template v-if="layout === 'groups' || layout === 'tens'">
        <div v-for="(group, groupIndex) in groups" :key="groupIndex" class="compter-group">
          <span v-for="(symbol, index) in group" :key="index" class="compter-object">{{ symbol }}</span>
        </div>
      </template>
      <template v-else>
        <span
          v-for="(symbol, index) in objects"
          :key="index"
          class="compter-object"
          :style="isScattered ? scatterStyle(index) : undefined"
        >{{ symbol }}</span>
      </template>
    </div>
    <div id="compter-choices" class="compter-choices" role="group" :aria-label="readText('compter.choicesLabel')">
      <v-btn
        v-for="choice in choices"
        :id="`compter-choice-${choice}`"
        :key="choice"
        class="compter-choice"
        :color="selectedChoice === choice ? 'primary' : 'surface'"
        size="x-large"
        :aria-label="readText('compter.choiceLabel', { number: choice })"
        @click="chooseNumber(choice)"
      >
        {{ choice }}
      </v-btn>
    </div>
    <p v-if="showTryAgain" id="compter-feedback" class="compter-feedback text-primary">{{ readText("feedback.tryAgain") }}</p>
    <v-btn
      v-if="showVerify"
      id="compter-verify"
      color="primary"
      size="x-large"
      rounded="xl"
      :disabled="selectedChoice === null"
      @click="confirmChoice"
    >
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.compter-game { display: flex; flex-direction: column; align-items: center; gap: 32px; width: 100%; }
.compter-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.compter-objects { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; width: 100%; max-width: 1100px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-nombres), 0.1); color: rgb(var(--v-theme-nombres)); }
.compter-group { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; padding: 8px 12px; border-radius: 20px; border: 3px dashed currentColor; }
.compter-object { font-size: 4rem; line-height: 1; }
.compter-choices { display: flex; flex-wrap: wrap; justify-content: center; gap: 24px; width: 100%; }
.compter-choice { min-width: 120px; min-height: 88px; font-size: 2.5rem; font-weight: 900; border-radius: 28px; color: rgb(var(--v-theme-nombres)); }
.compter-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .compter-question { font-size: 1.5rem; }
  .compter-object { font-size: 2.5rem; }
  .compter-objects { gap: 8px; padding: 16px; border-radius: 24px; }
  .compter-choices { gap: 12px; }
  .compter-choice { min-width: 72px; min-height: 72px; }
}
</style>
