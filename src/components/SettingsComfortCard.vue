<script setup lang="ts">
import { comfortSwitches } from "../helpers/settingsOptions";
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";
import type { HelpSettings } from "../types/settings";
import SettingsCard from "./SettingsCard.vue";

const help = defineModel<HelpSettings>("help", { required: true });

function readSwitchText(id: string, field: "label" | "hint"): string {
  return readText(`settingsPage.comfort.${id}.${field}` as TextKey);
}
</script>

<template>
  <SettingsCard :title="readText('settingsPage.comfort.title')" color="mots">
    <v-switch v-for="item in comfortSwitches" :id="`settings-comfort-${item.id}`" :key="item.id" :label="readSwitchText(item.id, 'label')" :messages="readSwitchText(item.id, 'hint')" :model-value="help[item.field]" color="primary" @update:model-value="help = { ...help, [item.field]: $event === true }" />
  </SettingsCard>
</template>
