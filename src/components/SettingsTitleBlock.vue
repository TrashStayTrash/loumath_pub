<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ canSave: boolean; isSaving: boolean; hasStudent: boolean }>();
defineEmits<{ defaults: []; save: [] }>();
</script>

<template>
  <div class="d-flex flex-column flex-md-row align-md-end justify-space-between ga-4">
    <div>
      <div class="text-overline text-ink-soft font-weight-bold">{{ readText("settingsPage.eyebrow") }}</div>
      <h1 class="text-h3 font-weight-bold text-ink">{{ readText("settingsPage.title") }}</h1>
      <p class="text-body-1 text-ink-soft intro">{{ readText("settingsPage.intro") }}</p>
    </div>
    <div class="d-flex flex-wrap ga-3">
      <v-btn id="settings-defaults" variant="outlined" color="primary" size="x-large" rounded="lg" :disabled="!hasStudent" @click="$emit('defaults')">{{ readText("settingsPage.defaults") }}</v-btn>
      <v-btn id="settings-save" variant="flat" color="primary" size="x-large" rounded="lg" :disabled="!canSave" :loading="isSaving" @click="$emit('save')">{{ readText("settingsPage.save") }}</v-btn>
    </div>
  </div>
</template>

<style scoped>
.intro { max-width: 640px; }
</style>
