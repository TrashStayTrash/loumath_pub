<script setup lang="ts">
import { wordListYears } from "../helpers/settingsOptions";
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";

const isOpen = defineModel<boolean>("open", { required: true });
const years = defineModel<number[]>("years", { required: true });

function toggleYear(year: number, enabled: boolean): void {
  const others = years.value.filter((current) => current !== year);
  years.value = (enabled ? [...others, year] : others).sort((first, second) => first - second);
}
</script>

<template>
  <v-dialog v-model="isOpen" max-width="520" scrollable>
    <v-card id="settings-word-lists-dialog" rounded="xl" class="pa-2">
      <v-card-title class="text-h5 font-weight-bold text-lettres">{{ readText("settingsPage.wordLists.title") }}</v-card-title>
      <v-card-text class="dialog-body">
        <p class="text-body-1 text-ink-soft mb-2">{{ readText("settingsPage.wordLists.help") }}</p>
        <v-checkbox v-for="year in wordListYears" :id="`settings-word-list-${year}`" :key="year" :label="readText(`settingsPage.wordLists.year${year}` as TextKey)" :model-value="years.includes(year)" color="primary" hide-details @update:model-value="toggleYear(year, $event === true)" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn id="settings-word-lists-close" variant="flat" color="primary" size="x-large" rounded="lg" @click="isOpen = false">{{ readText("settingsPage.wordLists.close") }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.dialog-body { max-height: 60vh; }
</style>
