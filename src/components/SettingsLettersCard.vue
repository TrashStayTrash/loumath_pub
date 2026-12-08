<script setup lang="ts">
import { lettersCaseOptions, lettersUsedOptions } from "../helpers/settingsOptions";
import { readText } from "../helpers/readText";
import type { LettersCase, LettersUsed } from "../types/settings";
import SettingsCard from "./SettingsCard.vue";

defineProps<{ wordListCount: number }>();
defineEmits<{ openWordLists: [] }>();
const lettersUsed = defineModel<LettersUsed>("lettersUsed", { required: true });
const lettersCase = defineModel<LettersCase>("lettersCase", { required: true });
const wordsPerLevel = defineModel<number[]>("wordsPerLevel", { required: true });

const usedItems = lettersUsedOptions.map((option) => ({ title: readText(option.textKey), value: option.value }));
const caseItems = lettersCaseOptions.map((option) => ({ title: readText(option.textKey), value: option.value }));

function changeWords(index: number, value: string): void {
  wordsPerLevel.value = wordsPerLevel.value.map((current, position) => (position === index ? Number(value) : current));
}
</script>

<template>
  <SettingsCard :title="readText('settingsPage.letters.title')" color="lettres">
    <v-select id="settings-letters-used" v-model="lettersUsed" :label="readText('settingsPage.letters.usedLabel')" :items="usedItems" color="lettres" variant="outlined" rounded="lg" hide-details class="mb-4" />
    <v-select id="settings-letters-case" v-model="lettersCase" :label="readText('settingsPage.letters.caseLabel')" :items="caseItems" color="lettres" variant="outlined" rounded="lg" hide-details class="mb-4" />
    <p class="text-subtitle-1 font-weight-bold text-lettres mb-2">{{ readText("settingsPage.letters.wordsLabel") }}</p>
    <div class="level-grid mb-4">
      <v-text-field v-for="(value, index) in wordsPerLevel" :id="`settings-words-level-${index + 1}`" :key="index" :label="readText('settingsPage.levelShort', { level: index + 1 })" :model-value="value" type="number" color="lettres" variant="outlined" rounded="lg" hide-details @update:model-value="changeWords(index, $event)" />
    </div>
    <v-btn id="settings-word-lists" variant="tonal" color="lettres" size="x-large" rounded="lg" block @click="$emit('openWordLists')">{{ readText("settingsPage.letters.wordLists", { count: wordListCount }) }}</v-btn>
  </SettingsCard>
</template>

<style scoped>
.level-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(80px, 1fr)); gap: 12px; }
</style>
