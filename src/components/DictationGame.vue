<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../helpers/readAloud";
import { readText } from "../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../types/game";
import type { HelpSettings } from "../types/settings";
import { KEYBOARD_LETTERS } from "../helpers/keyboardLayout";
import { APOSTROPHE_CHARACTER, SPACE_CHARACTER, appendCharacter, dictationLetters, eraseCharacter, initialAnswer, isFixedCharacter } from "../helpers/dictationAnswer";
import DictationKeyboard from "./DictationKeyboard.vue";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];
const FIRST_TYPING_LEVEL = 4;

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
/** Levels 1 to 3: the child chooses letters only, the game places the spaces and apostrophes. */
const placesFixedCharacters = computed(() => props.level < FIRST_TYPING_LEVEL);
const hasHint = computed(() => props.exercise.statement.hasHint === true || props.isHintUnlocked === true);
const typed = ref<string[]>([]);
const showTryAgain = ref(false);
const isSpeaking = ref(false);
const isChecked = ref(false);
const hasVoice = ref(canReadAloud());

/** Voices load a moment after the page opens, so the check is repeated when the list changes. */
function refreshVoice(): void {
  const hadVoice = hasVoice.value;
  hasVoice.value = canReadAloud();
  if (!hadVoice && hasVoice.value && !isChecked.value) listen();
}

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => typed.value.length === expected.value.length);
const hintText = computed(() => readText("miniDictee.hint", { count: String(dictationLetters(word.value).length), letter: expected.value[0] }));

function characterLabel(character: string): string {
  if (character === SPACE_CHARACTER) return readText("miniDictee.spaceLabel");
  if (character === APOSTROPHE_CHARACTER) return readText("miniDictee.apostropheLabel");
  return readText("miniDictee.slotFilledLabel", { letter: character });
}

function slotLabel(position: number): string {
  const character = typed.value[position];
  return character === undefined ? readText("miniDictee.slotLabel") : characterLabel(character);
}

function listen(): void {
  if (!hasVoice.value) return;
  isSpeaking.value = true;
  readAloud(word.value, () => { isSpeaking.value = false; });
}

function resetState(): void {
  typed.value = initialAnswer(expected.value, placesFixedCharacters.value);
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
  if (isComplete.value || (placesFixedCharacters.value && isFixedCharacter(letter))) return;
  const next = appendCharacter(typed.value, letter, expected.value, placesFixedCharacters.value);
  if (!showVerify.value && letter !== expected.value[typed.value.length]) {
    emitAnswer(false, [...typed.value, letter]);
    return;
  }
  typed.value = next;
  if (!showVerify.value && isComplete.value) emitAnswer(true, next);
  else showTryAgain.value = false;
}

function erase(): void {
  typed.value = eraseCharacter(typed.value, placesFixedCharacters.value);
  showTryAgain.value = false;
}

function verify(): void {
  if (!isComplete.value || isChecked.value) return;
  isChecked.value = true;
  emitAnswer(typed.value.join("") === word.value, typed.value);
}

function handleKey(event: KeyboardEvent): void {
  if (event.key === "Enter") {
    event.preventDefault();
    if (showVerify.value) verify();
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === SPACE_CHARACTER) event.preventDefault();
  if (key === "backspace") erase();
  else if (KEYBOARD_LETTERS.includes(key)) pressLetter(key);
}

/** A focused button would otherwise be clicked when the space key is released. */
function preventSpaceClick(event: KeyboardEvent): void {
  if (event.key === SPACE_CHARACTER) event.preventDefault();
}

watch(() => props.exercise, resetState, { immediate: true });
onMounted(() => {
  window.addEventListener("keydown", handleKey);
  if ("speechSynthesis" in window) window.speechSynthesis.addEventListener("voiceschanged", refreshVoice);
  refreshVoice();
  window.addEventListener("keyup", preventSpaceClick);
});
onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKey);
  if ("speechSynthesis" in window) window.speechSynthesis.removeEventListener("voiceschanged", refreshVoice);
  window.removeEventListener("keyup", preventSpaceClick);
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
        v-for="(character, position) in expected"
        :id="`mini-dictee-slot-${position}`"
        :key="position"
        class="dictee-slot"
        :class="{ 'dictee-slot-filled': typed[position] !== undefined, 'dictee-slot-fixed': isFixedCharacter(character) }"
        :aria-label="slotLabel(position)"
      >
        {{ typed[position] === SPACE_CHARACTER ? "" : typed[position] ?? "" }}
      </div>
    </div>
    <DictationKeyboard :has-automatic-fixed-characters="placesFixedCharacters" :can-erase="typed.length > 0" @press="pressLetter" @erase="erase" />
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
.dictee-slot-fixed { min-width: 44px; }
.dictee-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .dictee-question { font-size: 1.5rem; }
  .dictee-answer { gap: 6px; padding: 12px; }
  .dictee-slot { min-width: 40px; min-height: 64px; font-size: 2rem; border-radius: 14px; }
  .dictee-slot-fixed { min-width: 24px; }
}
</style>
