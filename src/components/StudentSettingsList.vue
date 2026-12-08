<script setup lang="ts">
import { readText } from "../helpers/readText";

export interface StudentSettingsRow {
  id: number;
  firstName: string;
  yearLabel: string;
}

defineProps<{ students: StudentSettingsRow[] }>();
const emit = defineEmits<{ edit: [studentId: number]; delete: [studentId: number] }>();
</script>

<template>
  <div id="student-settings-list" class="student-settings-list">
    <p v-if="students.length === 0" id="student-settings-empty" class="text-h6">{{ readText("studentSettings.empty") }}</p>
    <v-card v-for="student in students" :id="`student-settings-row-${student.id}`" :key="student.id" class="pa-4 student-settings-row" rounded="xl">
      <div class="student-settings-name">
        <span class="student-settings-first-name">{{ student.firstName }}</span>
        <span class="text-body-1">{{ readText("studentSettings.year", { year: student.yearLabel }) }}</span>
      </div>
      <v-btn :id="`student-edit-${student.id}`" size="x-large" variant="tonal" color="primary" @click="emit('edit', student.id)">{{ readText("studentSettings.edit") }}</v-btn>
      <v-btn :id="`student-delete-${student.id}`" size="x-large" variant="tonal" color="error" @click="emit('delete', student.id)">{{ readText("studentSettings.delete") }}</v-btn>
    </v-card>
  </div>
</template>

<style scoped>
.student-settings-list { display: flex; flex-direction: column; gap: 16px; max-width: var(--max-width-form-content); }
.student-settings-row { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.student-settings-name { display: flex; flex-direction: column; flex: 1; min-width: 140px; }
.student-settings-first-name { font-family: "Fredoka Variable", sans-serif; font-size: 1.75rem; font-weight: 700; }
</style>
