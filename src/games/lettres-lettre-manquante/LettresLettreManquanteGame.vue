<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import { sayLetter, stopSayingLetter } from "./lettreManquanteSpeech";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const sequence = computed(() => props.exercise.statement.sequence as string[]);
const gaps = computed(() => props.exercise.statement.gaps as number[]);
const choices = computed(() => props.exercise.statement.choices as string[]);
const isHeard = computed(() => props.exercise.statement.isHeard === true);
const expected = computed(() => props.exercise.rightAnswer.split(","));
const placed = ref<(string | null)[]>([]);
const selectedChoice = ref<string | null>(null);
const draggedChoice = ref<string | null>(null);
const showTryAgain = ref(false);
const isSpeaking = ref(false);
const hasNoVoice = ref(false);

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => placed.value.every((letter) => letter !== null));
const freeChoices = computed(() => choices.value.filter((choice) => !placed.value.includes(choice)));
const questionKey = computed(() => (isHeard.value ? "lettreManquante.questionHeard" : gaps.value.length > 1 ? "lettreManquante.questionDouble" : "lettreManquante.question"));

function gapNumber(position: number): number {
  return gaps.value.indexOf(position);
}

function listen(): void {
  const letter = expected.value[0];
  isSpeaking.value = true;
  hasNoVoice.value = !sayLetter(letter, () => { isSpeaking.value = false; });
  if (hasNoVoice.value) isSpeaking.value = false;
}

function resetState(): void {
  placed.value = gaps.value.map(() => null);
  selectedChoice.value = draggedChoice.value = null;
  showTryAgain.value = false;
  stopSayingLetter();
  hasNoVoice.value = false;
  if (isHeard.value) listen();
}

function emitAnswer(isRight: boolean, givenLetters: (string | null)[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: givenLetters.join(","), isRight });
}

function placeChoice(slot: number, choice: string): void {
  const next = [...placed.value];
  next[slot] = choice;
  if (!showVerify.value && choice !== expected.value[slot]) {
    emitAnswer(false, next);
    return;
  }
  placed.value = next;
  if (!showVerify.value && !next.includes(null)) emitAnswer(true, next);
  else showTryAgain.value = false;
}

const tapChoice = (choice: string): void => { selectedChoice.value = selectedChoice.value === choice ? null : choice; };

/** A filled slot gives its letter back; an empty one takes the letter picked up by tap (tap, then tap). */
function tapSlot(position: number): void {
  const slot = gapNumber(position);
  if (slot === -1) return;
  if (placed.value[slot] !== null) {
    placed.value = placed.value.map((letter, index) => (index === slot ? null : letter));
    return;
  }
  const choice = selectedChoice.value;
  if (choice === null) return;
  selectedChoice.value = null;
  placeChoice(slot, choice);
}

function dropOnSlot(position: number): void {
  const slot = gapNumber(position);
  const choice = draggedChoice.value;
  draggedChoice.value = null;
  selectedChoice.value = null;
  if (choice !== null && slot !== -1 && placed.value[slot] === null) placeChoice(slot, choice);
}

function verify(): void {
  emitAnswer(props.exercise.rightAnswer === placed.value.join(","), placed.value);
}

watch(() => props.exercise, resetState, { immediate: true });
onBeforeUnmount(stopSayingLetter);
</script>

<template>
  <div id="lettre-manquante-game" class="manquante-game">
    <h2 id="lettre-manquante-question" class="manquante-question text-ink">{{ readText(questionKey) }}</h2>
    <div v-if="isHeard" class="manquante-listen">
      <v-btn id="lettre-manquante-listen" color="primary" size="x-large" rounded="xl" prepend-icon="mdi-volume-high" :loading="isSpeaking" @click="listen">
        {{ readText("lettreManquante.listen") }}
      </v-btn>
      <p v-if="hasNoVoice" id="lettre-manquante-no-voice" class="text-medium-emphasis">{{ readText("lettreManquante.noVoice") }}</p>
    </div>
    <div id="lettre-manquante-row" class="manquante-row" role="group" :aria-label="readText('lettreManquante.rowLabel')">
      <template v-for="(letter, position) in sequence" :key="position">
        <button
          v-if="gapNumber(position) !== -1"
          :id="`lettre-manquante-slot-${gapNumber(position)}`"
          type="button"
          class="manquante-box manquante-slot"
          :class="{ 'manquante-slot-filled': placed[gapNumber(position)] !== null }"
          :aria-label="placed[gapNumber(position)] === null ? readText('lettreManquante.slotLabel') : readText('lettreManquante.slotFilledLabel', { letter: placed[gapNumber(position)] ?? '' })"
          @click="tapSlot(position)"
          @dragover.prevent
          @drop.prevent="dropOnSlot(position)"
        >
          {{ placed[gapNumber(position)] ?? "?" }}
        </button>
        <div v-else class="manquante-box manquante-letter" :aria-label="readText('lettreManquante.letterLabel', { letter })">{{ letter }}</div>
      </template>
    </div>
    <div id="lettre-manquante-choices" class="manquante-choices" role="group" :aria-label="readText('lettreManquante.choicesLabel')">
      <button v-for="choice in freeChoices" :id="`lettre-manquante-choice-${choice}`" :key="choice" type="button" class="manquante-choice" :class="{ 'manquante-choice-selected': selectedChoice === choice }" draggable="true" :aria-pressed="selectedChoice === choice" :aria-label="readText(selectedChoice === choice ? 'lettreManquante.choiceSelectedLabel' : 'lettreManquante.choiceLabel', { letter: choice })" @click="tapChoice(choice)" @dragstart="draggedChoice = choice" @dragend="draggedChoice = null">
        {{ choice }}
      </button>
    </div>
    <p id="lettre-manquante-feedback" class="manquante-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="lettre-manquante-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.manquante-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.manquante-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.manquante-listen { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.manquante-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-lettres), 0.08); }
.manquante-box { display: flex; align-items: center; justify-content: center; min-width: 110px; min-height: 130px; font-size: 3.5rem; font-weight: 900; border-radius: 28px; }
.manquante-letter { background: rgb(var(--v-theme-lettres)); color: rgb(var(--v-theme-on-primary)); }
.manquante-slot { touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-nombres)); background: rgb(var(--v-theme-surface)); color: rgba(var(--v-theme-nombres), 0.6); }
.manquante-slot-filled { border-style: solid; color: rgb(var(--v-theme-lettres)); }
.manquante-choices { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; }
.manquante-choice { min-width: 96px; min-height: 120px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; transition: transform 0.15s; background: rgba(var(--v-theme-lettres), 0.15); color: rgb(var(--v-theme-lettres)); border: 4px solid rgba(var(--v-theme-lettres), 0.3); }
.manquante-choice-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.manquante-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (prefers-reduced-motion: reduce) { .manquante-choice { transition: none; } }
@media (max-width: 600px) {
  .manquante-question { font-size: 1.5rem; }
  .manquante-row { gap: 8px; padding: 12px; }
  .manquante-box { min-width: 54px; min-height: 84px; font-size: 2rem; border-radius: 18px; }
  .manquante-choices { gap: 10px; }
  .manquante-choice { min-width: 64px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
</style>
