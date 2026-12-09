<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { englishWords } from "../../data/english/englishWords";
import { readText } from "../../helpers/readText";
import { speakChosenWord } from "../../helpers/speakChosenWord";
import type { TextKey } from "../../locales/fr";
import type { CorrectionMode, GameAnswerEvent, GameLevel, GeneratedExercise } from "../../types/game";
import type { HelpSettings } from "../../types/settings";
import ImagesEtMotsSlots from "./ImagesEtMotsSlots.vue";

const props = defineProps<{
  exercise: GeneratedExercise;
  level: GameLevel;
  aids: HelpSettings;
  correctionMode: CorrectionMode;
}>();

const emit = defineEmits<{ answer: [event: GameAnswerEvent] }>();

const placed = ref<Record<number, string>>({});
const selectedWord = ref<string | null>(null);
const draggedWord = ref<string | null>(null);
const showTryAgain = ref(false);

const imageWords = computed(() => props.exercise.statement.images as string[]);
const bank = computed(() => props.exercise.statement.bank as string[]);
const images = computed(() => imageWords.value.map((word) => {
  const entry = englishWords.find((candidate) => candidate.word === word);
  if (entry === undefined) throw new Error(`Mot anglais inconnu : ${word}.`);
  return entry;
}));
const freeWords = computed(() => bank.value.filter((word) => !Object.values(placed.value).includes(word)));
const showVerify = computed(() => props.correctionMode === "at_verify" || props.correctionMode === "at_next_question");
const verifyTextKey = computed<TextKey>(() => (props.correctionMode === "at_verify" ? "feedback.verify" : "feedback.next"));
const isComplete = computed(() => imageWords.value.every((_word, slot) => placed.value[slot] !== undefined));
const themeCodes = computed(() => [...new Set(images.value.map((entry) => entry.theme))]);

function givenAnswer(): string {
  return imageWords.value.map((_word, slot) => placed.value[slot] ?? "").join(",");
}

function placeWord(word: string, slot: number): void {
  if (!showVerify.value && imageWords.value[slot] !== word) {
    emit("answer", { givenAnswer: `${word}:${imageWords.value[slot]}`, isRight: false });
    showTryAgain.value = true;
    return;
  }
  placed.value = { ...placed.value, [slot]: word };
  void speakChosenWord(word);
  showTryAgain.value = false;
  if (!showVerify.value && isComplete.value) emit("answer", { givenAnswer: givenAnswer(), isRight: true });
}

function tapWord(word: string): void {
  selectedWord.value = selectedWord.value === word ? null : word;
  if (selectedWord.value !== null) void speakChosenWord(word);
}

function startDrag(word: string): void {
  draggedWord.value = word;
  void speakChosenWord(word);
}

function tapSlot(slot: number): void {
  if (selectedWord.value === null) return;
  placeWord(selectedWord.value, slot);
  selectedWord.value = null;
}

function dropOnSlot(slot: number): void {
  if (draggedWord.value !== null) placeWord(draggedWord.value, slot);
  draggedWord.value = null;
  selectedWord.value = null;
}

function takeBack(slot: number): void {
  const { [slot]: _removed, ...remaining } = placed.value;
  placed.value = remaining;
}

function verify(): void {
  emit("answer", { givenAnswer: givenAnswer(), isRight: props.exercise.rightAnswer === givenAnswer() });
}

watch(() => props.exercise, () => {
  placed.value = {};
  selectedWord.value = null;
  draggedWord.value = null;
  showTryAgain.value = false;
});
</script>

<template>
  <div id="images-et-mots-game" class="images-et-mots-game">
    <h2 id="images-et-mots-question" class="images-et-mots-question text-ink">{{ readText("anglaisImages.question") }}</h2>
    <div id="images-et-mots-themes" class="images-et-mots-themes" role="group" :aria-label="readText('anglaisImages.themesLabel')">
      <span v-for="code in themeCodes" :key="code" class="images-et-mots-chip">{{ readText(`settingsPage.theme.${code}` as TextKey) }}</span>
    </div>
    <ImagesEtMotsSlots :images="images" :placed="placed" :can-take-back="showVerify" @choose="tapSlot" @drop="dropOnSlot" @take-back="takeBack" />
    <div id="images-et-mots-words" class="images-et-mots-words" role="group" :aria-label="readText('anglaisImages.wordsLabel')">
      <button
        v-for="word in freeWords"
        :id="`images-et-mots-word-${word}`"
        :key="word"
        type="button"
        class="images-et-mots-word"
        :class="{ 'images-et-mots-word-selected': selectedWord === word }"
        draggable="true"
        :aria-pressed="selectedWord === word"
        @click="tapWord(word)"
        @dragstart="startDrag(word)"
        @dragend="draggedWord = null"
      >{{ word }}</button>
    </div>
    <p id="images-et-mots-feedback" class="images-et-mots-feedback text-primary">{{ showTryAgain ? readText("feedback.tryAgain") : "" }}</p>
    <v-btn v-if="showVerify" id="images-et-mots-verify" color="primary" size="x-large" rounded="xl" :disabled="!isComplete" @click="verify">
      {{ readText(verifyTextKey) }}
    </v-btn>
    <p id="images-et-mots-credit" class="images-et-mots-credit text-ink-soft">{{ readText("english.imagesCredit") }}</p>
  </div>
</template>

<style scoped>
.images-et-mots-game { display: flex; flex-direction: column; align-items: center; gap: 24px; width: 100%; }
.images-et-mots-question { font-size: 2.25rem; font-weight: 800; text-align: center; }
.images-et-mots-themes { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.images-et-mots-chip { padding: 12px 28px; font-size: 1.5rem; font-weight: 800; border-radius: 999px; background: rgb(var(--v-theme-anglais)); color: rgb(var(--v-theme-on-secondary)); }
.images-et-mots-words { display: flex; flex-wrap: wrap; justify-content: center; gap: 20px; min-height: 96px; }
.images-et-mots-word { min-width: 120px; min-height: 80px; padding: 0 28px; font-size: 2rem; font-weight: 900; border-radius: 28px; cursor: grab; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-anglais), 0.15); color: rgb(var(--v-theme-anglais)); border: 4px solid rgba(var(--v-theme-anglais), 0.3); }
.images-et-mots-word-selected { border-color: rgb(var(--v-theme-primary)); background: rgba(var(--v-theme-primary), 0.2); transform: translateY(-8px); }
.images-et-mots-feedback { min-height: 2rem; font-size: 1.5rem; font-weight: 800; }
.images-et-mots-credit { font-size: 1rem; font-weight: 700; align-self: flex-start; }
@media (max-width: 600px) {
  .images-et-mots-question { font-size: 1.5rem; }
  .images-et-mots-chip { padding: 8px 18px; font-size: 1.125rem; }
  .images-et-mots-word { min-height: 64px; font-size: 1.5rem; }
}
</style>
