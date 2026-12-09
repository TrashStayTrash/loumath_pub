<script setup lang="ts">
import { ENGLISH_THEME_CODES } from "../data/english/englishTypes";
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";
import SettingsCard from "./SettingsCard.vue";

const themes = defineModel<string[]>("themes", { required: true });

function toggleTheme(code: string, enabled: boolean): void {
  const others = themes.value.filter((theme) => theme !== code);
  themes.value = enabled ? [...others, code] : others;
}
</script>

<template>
  <SettingsCard :title="readText('settingsPage.english.title')" color="anglais">
    <p class="text-body-1 text-ink-soft mb-2">{{ readText("settingsPage.english.help") }} {{ readText("settingsPage.english.count", { count: themes.length }) }}</p>
    <div class="themes-grid">
      <v-checkbox v-for="code in ENGLISH_THEME_CODES" :id="`settings-theme-${code}`" :key="code" :label="readText(`settingsPage.theme.${code}` as TextKey)" :model-value="themes.includes(code)" color="primary" hide-details @update:model-value="toggleTheme(code, $event === true)" />
    </div>
  </SettingsCard>
</template>

<style scoped>
.themes-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); column-gap: 12px; }
</style>
