<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../../helpers/readAloud";
import { readText } from "../../helpers/readText";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";

const CORRECTION_MODES_WITH_BUTTON: CorrectionMode[] = ["at_verify", "at_next_question"];

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const isSound = computed(() => props.exercise.statement.kind === "sound");
const before = computed(() => String(props.exercise.statement.before));
const after = computed(() => String(props.exercise.statement.after));
const word = computed(() => String(props.exercise.statement.word));
const choices = computed(() => props.exercise.statement.choices as string[]);
const placed = ref<string | null>(null);
const selected = ref<string | null>(null);
const dragged = ref<string | null>(null);
const showTryAgain = ref(false);
const isSpeaking = ref(false);
const hasNoVoice = ref(false);

const showVerify = computed(() => CORRECTION_MODES_WITH_BUTTON.includes(props.correctionMode));
const verifyTextKey = computed(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const questionKey = computed(() => (isSound.value ? "sonMystere.questionSound" : "sonMystere.questionSpelling"));

function label(choice: string): string {
  return isSound.value ? `[${choice}]` : choice;
}

function listen(): void {
  hasNoVoice.value = !canReadAloud();
  if (hasNoVoice.value) return;
  isSpeaking.value = true;
  readAloud(word.value, () => { isSpeaking.value = false; });
}

function resetState(): void {
  placed.value = null;
  selected.value = null;
  dragged.value = null;
  showTryAgain.value = false;
  stopReadingAloud();
  listen();
}

function emitAnswer(isRight: boolean, given: string): void {
  showTryAgain.value = !isRight && !showVerify.value;
  emit("answer", { givenAnswer: given, isRight });
}

function place(choice: string): void {
  if (!showVerify.value && choice !== props.exercise.rightAnswer) {
    emitAnswer(false, choice);
    return;
  }
  placed.value = choice;
  if (showVerify.value) showTryAgain.value = false;
  else emitAnswer(true, choice);
}

function tapChoice(choice: string): void {
  selected.value = selected.value === choice ? null : choice;
}

function tapSlot(): void {
  if (placed.value !== null) {
    placed.value = null;
    return;
  }
  if (selected.value === null) return;
  place(selected.value);
  selected.value = null;
}

function dropOnSlot(): void {
  if (dragged.value !== null && placed.value === null) place(dragged.value);
  dragged.value = null;
  selected.value = null;
}

function verify(): void {
  if (placed.value !== null) emitAnswer(placed.value === props.exercise.rightAnswer, placed.value);
}

watch(() => props.exercise, resetState, { immediate: true });
onBeforeUnmount(stopReadingAloud);
</script>

<template>
  <div id="son-mystere-game" class="son-game">
    <h2 id="son-mystere-question" class="son-question text-ink">{{ readText(questionKey) }}</h2>
    <div class="son-listen">
      <v-btn id="son-mystere-listen" color="primary" size="x-large" icon="mdi-volume-high" :loading="isSpeaking" :aria-label="readText('sonMystere.listen')" @click="listen" />
      <p v-if="hasNoVoice" id="son-mystere-no-voice" class="text-medium-emphasis">{{ readText("sonMystere.noVoice") }}</p>
    </div>
    <div id="son-mystere-word" class="son-word" role="group" :aria-label="readText('sonMystere.wordLabel')">
      <span class="son-text text-ink">{{ before }}</span>
      <button
        id="son-mystere-slot"
        type="button"
        class="son-slot"
        :class="{ 'son-slot-filled': placed !== null }"
        :aria-label="placed === null ? readText('sonMystere.slotLabel') : readText('sonMystere.slotFilledLabel', { choice: placed })"
        @click="tapSlot"
        @dragover.prevent
        @drop.prevent="dropOnSlot"
      >
        {{ placed === null ? "?" : label(placed) }}
      </button>
      <span class="son-text text-ink">{{ after }}</span>
    </div>
    <div id="son-mystere-choices" class="son-choices" role="group" :aria-label="readText('sonMystere.choicesLabel')">
      <button
        v-for="choice in choices.filter((item) => item !== placed)"
        :id="`son-mystere-choice-${choice}`"
        :key="choice"
        type="button"
        class="son-choice"
        :class="{ 'son-choice-selected': selected === choice }"
        draggable="true"
        :aria-pressed="selected === choice"
        :aria-label="readText(selected === choice ? 'sonMystere.choiceSelectedLabel' : isSound ? 'sonMystere.choiceSoundLabel' : 'sonMystere.choiceSpellingLabel', { choice })"
        @click="tapChoice(choice)"
        @dragstart="dragged = choice"
        @dragend="dragged = null"
      >
        {{ label(choice) }}
      </button>
    </div>
    <p id="son-mystere-feedback" class="son-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="son-mystere-verify" color="primary" size="x-large" rounded="xl" :disabled="placed === null" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.son-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.son-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.son-listen { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.son-word { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-lettres), 0.08); }
.son-text { font-size: 5rem; font-weight: 900; }
.son-slot { min-width: 130px; min-height: 130px; padding: 0 16px; font-size: 3rem; font-weight: 900; border-radius: 28px; touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-nombres)); background: rgb(var(--v-theme-surface)); color: rgba(var(--v-theme-nombres), 0.6); }
.son-slot-filled { border-style: solid; color: rgb(var(--v-theme-lettres)); }
.son-choices { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; width: 100%; max-width: 1400px; min-height: 120px; }
.son-choice { min-width: 130px; min-height: 120px; padding: 0 20px; font-size: 3rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-lettres), 0.15); color: rgb(var(--v-theme-lettres)); border: 4px solid rgba(var(--v-theme-lettres), 0.3); transition: transform 0.15s; }
.son-choice-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.son-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
@media (max-width: 600px) {
  .son-question { font-size: 1.5rem; }
  .son-text { font-size: 2.75rem; }
  .son-slot { min-width: 84px; min-height: 84px; font-size: 2rem; border-radius: 20px; }
  .son-choices { gap: 10px; }
  .son-choice { min-width: 84px; min-height: 80px; font-size: 2rem; border-radius: 20px; }
}
@media (prefers-reduced-motion: reduce) {
  .son-choice { transition: none; }
}
</style>
