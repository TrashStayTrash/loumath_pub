<script setup lang="ts">
import { computed } from "vue";
import { readText } from "../helpers/readText";

defineProps<{ title: string; errorMessages: string[] }>();
defineEmits<{ save: []; cancel: [] }>();
const isOpen = defineModel<boolean>("open", { required: true });
const name = defineModel<string>("name", { default: "" });
const wordsText = defineModel<string>("wordsText", { default: "" });

const wordCount = computed(() => wordsText.value.split(/\s*\n\s*/).filter((line) => line.length > 0).length);
</script>

<template>
  <v-dialog v-model="isOpen" max-width="560" scrollable>
    <v-card id="dictation-list-dialog" rounded="xl" class="pa-2">
      <v-card-title class="text-h5 font-weight-bold text-mots">{{ title }}</v-card-title>
      <v-card-text class="dialog-body">
        <v-text-field id="dictation-list-name" v-model="name" :label="readText('dictationLists.dialog.nameLabel')" :placeholder="readText('dictationLists.dialog.namePlaceholder')" :hint="readText('dictationLists.dialog.nameHint')" persistent-hint variant="outlined" class="mb-4" />
        <v-textarea id="dictation-list-words" v-model="wordsText" :label="readText('dictationLists.dialog.wordsLabel')" :hint="readText('dictationLists.dialog.wordsHint')" persistent-hint rows="8" auto-grow variant="outlined" />
        <p id="dictation-list-counter" class="text-body-2 text-ink-soft mt-2">{{ readText("dictationLists.dialog.wordsCounter", { count: wordCount }) }}</p>
        <v-alert v-if="errorMessages.length > 0" id="dictation-list-errors" type="warning" variant="tonal" class="mt-3">
          <p v-for="message in errorMessages" :key="message">{{ message }}</p>
        </v-alert>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn id="dictation-list-cancel" variant="text" size="x-large" rounded="lg" @click="$emit('cancel')">{{ readText("dictationLists.dialog.cancel") }}</v-btn>
        <v-btn id="dictation-list-save" variant="flat" color="primary" size="x-large" rounded="lg" @click="$emit('save')">{{ readText("dictationLists.dialog.save") }}</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.dialog-body { max-height: 65vh; }
</style>
