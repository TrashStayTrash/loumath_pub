<script setup lang="ts">
import { readText } from "../helpers/readText";
import SettingsYearChange from "./SettingsYearChange.vue";

defineProps<{ studentOptions: { title: string; value: number }[]; yearLabel: string; currentYear: number; saveYear: (year: number) => Promise<void> }>();
const selectedId = defineModel<number | null>("selectedId", { required: true });
</script>

<template>
  <div class="d-flex flex-column flex-sm-row align-sm-center ga-3">
    <span class="text-h6 text-ink">{{ readText("settingsPage.studentLabel") }}</span>
    <v-select id="settings-student" v-model="selectedId" :items="studentOptions" variant="outlined" rounded="lg" hide-details class="student-select" />
    <v-chip id="settings-year" color="primary" variant="tonal" size="large">{{ readText("settingsPage.studyYear", { year: yearLabel }) }}</v-chip>
    <SettingsYearChange :current-year="currentYear" :save-year="saveYear" />
  </div>
</template>

<style scoped>
.student-select { max-width: 280px; }
</style>
