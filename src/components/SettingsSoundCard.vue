<script setup lang="ts">
import { soundSwitches } from "../helpers/settingsOptions";
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";
import type { SoundSettings } from "../types/settings";
import SettingsCard from "./SettingsCard.vue";

const sound = defineModel<SoundSettings>("sound", { required: true });

function readSwitchText(id: string, field: "label" | "hint"): string {
  return readText(`settingsPage.sound.${id}.${field}` as TextKey);
}
</script>

<template>
  <SettingsCard :title="readText('settingsPage.sound.title')" color="mots">
    <v-switch v-for="item in soundSwitches" :id="`settings-sound-${item.id}`" :key="item.id" :label="readSwitchText(item.id, 'label')" :messages="readSwitchText(item.id, 'hint')" :model-value="sound[item.field]" color="primary" @update:model-value="sound = { ...sound, [item.field]: $event === true }" />
  </SettingsCard>
</template>
