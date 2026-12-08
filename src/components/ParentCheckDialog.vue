<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ firstFactor: number; secondFactor: number; errorMessage: string }>();
const isOpen = defineModel<boolean>("open", { default: false });
const answer = defineModel<string>("answer", { default: "" });
const emit = defineEmits<{ confirm: []; cancel: [] }>();
</script>

<template>
  <v-dialog v-model="isOpen" max-width="480" persistent>
    <v-card id="parent-check-dialog" class="pa-6" rounded="xl">
      <h3 class="parent-check-title">{{ readText("parentCheck.title") }}</h3>
      <p id="parent-check-question" class="parent-check-question">{{ readText("parentCheck.question", { first: firstFactor, second: secondFactor }) }}</p>
      <v-text-field id="parent-check-answer" v-model="answer" :label="readText('parentCheck.answerLabel')" inputmode="numeric" variant="outlined" autofocus @keyup.enter="emit('confirm')" />
      <v-alert v-if="errorMessage" id="parent-check-error-slot" class="mb-4" type="info" variant="tonal">{{ errorMessage }}</v-alert>
      <div class="parent-check-actions">
        <v-btn id="parent-check-confirm" size="x-large" color="primary" @click="emit('confirm')">{{ readText("parentCheck.confirm") }}</v-btn>
        <v-btn id="parent-check-cancel" size="x-large" variant="tonal" color="primary" @click="emit('cancel')">{{ readText("parentCheck.cancel") }}</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.parent-check-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.5rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
.parent-check-question { font-family: "Fredoka Variable", sans-serif; font-size: 2.5rem; text-align: center; margin-bottom: 16px; }
.parent-check-actions { display: flex; gap: 16px; flex-wrap: wrap; }
</style>
