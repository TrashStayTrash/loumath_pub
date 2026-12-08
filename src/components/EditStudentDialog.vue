<script setup lang="ts">
import { readText } from "../helpers/readText";
import YearButtons from "./YearButtons.vue";

defineProps<{ errorMessage: string }>();
const isOpen = defineModel<boolean>("open", { default: false });
const firstName = defineModel<string>("firstName", { default: "" });
const year = defineModel<number | null>("year", { default: null });
const emit = defineEmits<{ save: []; cancel: [] }>();
</script>

<template>
  <v-dialog v-model="isOpen" max-width="560" persistent>
    <v-card id="edit-student-dialog" class="pa-6" rounded="xl">
      <h3 class="edit-student-title">{{ readText("editStudent.title") }}</h3>
      <v-text-field id="edit-student-name" v-model="firstName" :label="readText('editStudent.nameLabel')" variant="outlined" />
      <p class="text-h6 mb-2">{{ readText("editStudent.yearLabel") }}</p>
      <YearButtons class="mb-6" id-prefix="edit-student" :selected-year="year" @select="year = $event" />
      <v-alert v-if="errorMessage" id="edit-student-error-slot" class="my-4" type="info" variant="tonal">{{ errorMessage }}</v-alert>
      <div class="edit-student-actions">
        <v-btn id="edit-student-save" size="x-large" color="primary" @click="emit('save')">{{ readText("editStudent.save") }}</v-btn>
        <v-btn id="edit-student-cancel" size="x-large" variant="tonal" color="primary" @click="emit('cancel')">{{ readText("editStudent.cancel") }}</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.edit-student-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.5rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
.edit-student-actions { display: flex; gap: 16px; flex-wrap: wrap; }
</style>
