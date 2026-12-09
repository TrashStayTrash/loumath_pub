<script setup lang="ts">
import { ref } from "vue";
import type { StudentSettings } from "../types/settings";
import SettingsComfortCard from "./SettingsComfortCard.vue";
import SettingsEnglishCard from "./SettingsEnglishCard.vue";
import SettingsGamesCard from "./SettingsGamesCard.vue";
import SettingsLettersCard from "./SettingsLettersCard.vue";
import SettingsNumbersCard from "./SettingsNumbersCard.vue";
import SettingsSoundCard from "./SettingsSoundCard.vue";
import SettingsWordListsDialog from "./SettingsWordListsDialog.vue";

const settings = defineModel<StudentSettings>({ required: true });
const isWordListsOpen = ref(false);

function patch(changes: Partial<StudentSettings>): void {
  settings.value = { ...settings.value, ...changes };
}
</script>

<template>
  <v-row id="settings-form">
    <v-col cols="12" lg="6">
      <SettingsNumbersCard :levels="settings.number_levels" :cards-mode="settings.cards_mode" @update:levels="patch({ number_levels: $event })" @update:cards-mode="patch({ cards_mode: $event })" />
    </v-col>
    <v-col cols="12" lg="6">
      <SettingsLettersCard
        :letters-used="settings.letters_used"
        :letters-case="settings.letters_case"
        :words-per-level="settings.words_per_level"
        :word-list-count="settings.word_list_years.length"
        @update:letters-used="patch({ letters_used: $event })"
        @update:letters-case="patch({ letters_case: $event })"
        @update:words-per-level="patch({ words_per_level: $event })"
        @open-word-lists="isWordListsOpen = true"
      />
    </v-col>
    <v-col cols="12" lg="6">
      <SettingsGamesCard :games="settings.games" @update:games="patch({ games: $event })" />
    </v-col>
    <v-col cols="12" lg="6">
      <SettingsComfortCard :help="settings.help" @update:help="patch({ help: $event })" />
    </v-col>
    <v-col cols="12" lg="6">
      <SettingsSoundCard :sound="settings.sound" @update:sound="patch({ sound: $event })" />
    </v-col>
    <v-col cols="12" lg="6">
      <SettingsEnglishCard :themes="settings.english_themes" @update:themes="patch({ english_themes: $event })" />
    </v-col>
    <SettingsWordListsDialog v-model:open="isWordListsOpen" :years="settings.word_list_years" @update:years="patch({ word_list_years: $event })" />
  </v-row>
</template>
