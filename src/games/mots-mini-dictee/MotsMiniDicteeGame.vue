<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../../helpers/readAloud";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import { KEYBOARD_LETTERS, KEYBOARD_ROWS } from "./keyboardLayout";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
  isHintUnlocked?: boolean;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const word = computed(() => props.exercise.statement.word as string);
const expected = computed(() => [...word.value]);
const hasHint = computed(() => props.exercise.statement.hasHint === true || props.isHintUnlocked === true);
const typed = ref<string[]>([]);
const showTryAgain = ref(false);
const isSpeaking = ref(false);
const isChecked = ref(false);
const hasVoice = canReadAloud();

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => typed.value.length === expected.value.length);
const hintText = computed(() => readText("miniDictee.hint", { count: String(expected.value.length), letter: expected.value[0] }));

function listen(): void {
  if (!hasVoice) return;
  isSpeaking.value = true;
  readAloud(word.value, () => { isSpeaking.value = false; });
}

function resetState(): void {
  typed.value = [];
  isChecked.value = false;
  showTryAgain.value = isSpeaking.value = false;
  stopReadingAloud();
  listen();
}

function emitAnswer(isRight: boolean, given: string[]): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: given.join(""), isRight });
}

function pressLetter(letter: string): void {
  if (isComplete.value) return;
  const next = [...typed.value, letter];
  if (!showVerify.value && letter !== expected.value[typed.value.length]) {
    emitAnswer(false, next);
    return;
  }
  typed.value = next;
  if (!showVerify.value && isComplete.value) emitAnswer(true, next);
  else showTryAgain.value = false;
}

function erase(): void {
  typed.value = typed.value.slice(0, -1);
  showTryAgain.value = false;
}

function verify(): void {
  if (!isComplete.value || isChecked.value) return;
  isChecked.value = true;
  emitAnswer(typed.value.join("") === word.value, typed.value);
}

function handleKey(event: KeyboardEvent): void {
  if (event.key === "Enter") {
    if (showVerify.value) verify();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === "backspace") erase();
  else if (KEYBOARD_LETTERS.includes(key)) pressLetter(key);
}

watch(() => props.exercise, resetState, { immediate: true });
onMounted(() => window.addEventListener("keydown", handleKey));
onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKey);
  stopReadingAloud();
});
</script>

<template>
  <div id="mini-dictee-game" class="dictee-game">
    <h2 id="mini-dictee-question" class="dictee-question text-ink">{{ readText("miniDictee.question") }}</h2>
    <div class="dictee-listen">
      <v-btn id="mini-dictee-listen" color="primary" icon="mdi-volume-high" size="x-large" :loading="isSpeaking" :disabled="!hasVoice" :aria-label="readText('miniDictee.listen')" @click="listen" />
      <p v-if="hasHint" id="mini-dictee-hint" class="dictee-hint text-ink">{{ hintText }}</p>
    </div>
    <p v-if="!hasVoice" id="mini-dictee-no-voice" class="text-medium-emphasis dictee-no-voice">{{ readText("miniDictee.noVoice") }}</p>
    <div id="mini-dictee-answer" class="dictee-answer" role="group" :aria-label="readText('miniDictee.answerLabel')">
      <div
        v-for="(_, position) in expected"
        :id="`mini-dictee-slot-${position}`"
        :key="position"
        class="dictee-slot"
        :class="{ 'dictee-slot-filled': typed[position] !== undefined }"
        :aria-label="typed[position] === undefined ? readText('miniDictee.slotLabel') : readText('miniDictee.slotFilledLabel', { letter: typed[position] })"
      >
        {{ typed[position] ?? "" }}
      </div>
    </div>
    <div id="mini-dictee-keyboard" class="dictee-keyboard" role="group" :aria-label="readText('miniDictee.keyboardLabel')">
      <div v-for="(row, rowIndex) in KEYBOARD_ROWS" :key="rowIndex" class="dictee-row">
        <button v-for="letter in row" :id="`mini-dictee-key-${letter}`" :key="letter" type="button" class="dictee-key" :aria-label="readText('miniDictee.keyLabel', { letter })" @click="pressLetter(letter)">{{ letter }}</button>
        <button v-if="rowIndex === KEYBOARD_ROWS.length - 1" id="mini-dictee-erase" type="button" class="dictee-key dictee-erase" :disabled="typed.length === 0" :aria-label="readText('miniDictee.erase')" @click="erase">
          <v-icon icon="mdi-backspace-outline" />
        </button>
      </div>
    </div>
    <p id="mini-dictee-feedback" class="dictee-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="mini-dictee-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.dictee-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.dictee-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.dictee-listen { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px; }
.dictee-hint { font-size: 1.25rem; font-weight: 700; }
.dictee-no-voice { text-align: center; }
.dictee-answer { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-mots), 0.08); }
.dictee-slot { display: flex; align-items: center; justify-content: center; min-width: 88px; min-height: 120px; font-size: 3.5rem; font-weight: 900; border-radius: 24px; border: 4px dashed rgb(var(--v-theme-primary)); background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-ink)); }
.dictee-slot-filled { border-style: solid; }
.dictee-keyboard { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.dictee-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.dictee-key { min-width: 80px; min-height: 80px; font-size: 2.25rem; font-weight: 900; border-radius: 24px; cursor: pointer; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-mots), 0.15); color: rgb(var(--v-theme-ink)); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.dictee-key:active { transform: scale(0.94); }
.dictee-key:disabled { opacity: 0.5; cursor: default; }
.dictee-erase { background: rgba(var(--v-theme-error), 0.15); border-color: rgba(var(--v-theme-error), 0.3); }
.dictee-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .dictee-question { font-size: 1.5rem; }
  .dictee-answer { gap: 6px; padding: 12px; }
  .dictee-slot { min-width: 40px; min-height: 64px; font-size: 2rem; border-radius: 14px; }
  .dictee-row { gap: 6px; }
  .dictee-key { min-width: 44px; min-height: 56px; padding: 0; font-size: 1.5rem; border-radius: 14px; }
}
@media (prefers-reduced-motion: reduce) { .dictee-key { transition: none; } .dictee-key:active { transform: none; } }
</style>
