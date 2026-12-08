<script setup lang="ts">
import { cardsModeOptions } from "../helpers/settingsOptions";
import { readText } from "../helpers/readText";
import type { CardsMode } from "../types/settings";
import SettingsCard from "./SettingsCard.vue";

const levels = defineModel<number[]>("levels", { required: true });
const cardsMode = defineModel<CardsMode>("cardsMode", { required: true });

const cardsItems = cardsModeOptions.map((option) => ({ title: readText(option.textKey), value: option.value }));

function changeLevel(index: number, value: string): void {
  levels.value = levels.value.map((current, position) => (position === index ? Number(value) : current));
}
</script>

<template>
  <SettingsCard :title="readText('settingsPage.numbers.title')" color="nombres">
    <p class="text-body-1 text-ink-soft mb-4">{{ readText("settingsPage.numbers.help") }}</p>
    <div class="level-grid mb-4">
      <v-text-field v-for="(value, index) in levels" :id="`settings-n-level-${index + 1}`" :key="index" :label="readText('settingsPage.level', { level: index + 1 })" :model-value="value" type="number" color="nombres" variant="outlined" rounded="lg" hide-details @update:model-value="changeLevel(index, $event)" />
    </div>
    <v-select id="settings-cards-mode" v-model="cardsMode" :label="readText('settingsPage.numbers.cardsLabel')" :items="cardsItems" color="nombres" variant="outlined" rounded="lg" hide-details />
  </SettingsCard>
</template>

<style scoped>
.level-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(96px, 1fr)); gap: 12px; }
</style>
