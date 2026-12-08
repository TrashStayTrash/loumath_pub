<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ firstName: string; errorMessage: string }>();
const isOpen = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ keep: []; confirm: [] }>();
</script>

<template>
  <v-dialog v-model="isOpen" max-width="520" persistent>
    <v-card id="delete-student-dialog" class="pa-6" rounded="xl">
      <h3 class="delete-student-title">{{ readText("deleteStudent.title", { name: firstName }) }}</h3>
      <v-alert id="delete-student-warning" type="warning" variant="tonal" class="mb-6">{{ readText("deleteStudent.warning") }}</v-alert>
      <v-alert v-if="errorMessage" id="delete-student-error" class="mb-6" type="info" variant="tonal">{{ errorMessage }}</v-alert>
      <div class="delete-student-actions">
        <v-btn id="delete-student-keep" size="x-large" color="primary" autofocus @click="emit('keep')">{{ readText("deleteStudent.keep") }}</v-btn>
        <v-btn id="delete-student-confirm" size="x-large" variant="tonal" color="error" @click="emit('confirm')">{{ readText("deleteStudent.confirm") }}</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.delete-student-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.5rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
.delete-student-actions { display: flex; gap: 16px; flex-wrap: wrap; }
</style>
