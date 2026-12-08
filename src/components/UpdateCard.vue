<script setup lang="ts">
import { readText } from "../helpers/readText";
import type { UpdateCardState } from "../types/update";

defineProps<{ state: UpdateCardState; version?: string; percent?: number | null; isChecking?: boolean }>();
const hasConsent = defineModel<boolean>("hasConsent", { default: false });
const emit = defineEmits<{ check: []; install: []; later: []; cancel: []; retry: [] }>();
</script>

<template>
  <v-card id="update-card" class="pa-6" rounded="xl" :data-state="state">
    <div class="update-card-body">
      <template v-if="state === 'consent'">
        <v-checkbox id="update-consent" v-model="hasConsent" :label="readText('update.consent')" color="primary" hide-details />
        <v-btn id="update-check" size="x-large" color="primary" :disabled="!hasConsent" :loading="isChecking" @click="emit('check')">{{ readText("update.check") }}</v-btn>
      </template>
      <template v-else-if="state === 'upToDate'">
        <p id="update-up-to-date" class="text-h6">{{ readText("update.upToDate") }}</p>
      </template>
      <template v-else-if="state === 'available'">
        <p class="text-h6">{{ readText("update.available", { version: version ?? "" }) }}</p>
        <div class="update-card-actions">
          <v-btn id="update-install" size="x-large" color="primary" @click="emit('install')">{{ readText("update.install") }}</v-btn>
          <v-btn id="update-later" size="x-large" variant="tonal" color="primary" @click="emit('later')">{{ readText("update.later") }}</v-btn>
        </div>
      </template>
      <template v-else-if="state === 'downloading'">
        <p class="text-h6">{{ readText("update.downloading") }}</p>
        <v-progress-linear id="update-progress" :model-value="percent ?? 0" :indeterminate="percent == null" color="primary" height="16" rounded />
        <p v-if="percent != null" class="text-body-1">{{ readText("update.progress", { percent }) }}</p>
        <v-btn id="update-cancel" size="x-large" variant="tonal" color="primary" @click="emit('cancel')">{{ readText("update.cancel") }}</v-btn>
      </template>
      <p v-else-if="state === 'installing'" id="update-installing" class="text-h6">{{ readText("update.installing") }}</p>
      <template v-else>
        <v-alert id="update-error" type="error" variant="tonal">{{ readText("update.error") }}</v-alert>
        <div class="update-card-actions">
          <v-btn id="update-retry" size="x-large" color="primary" @click="emit('retry')">{{ readText("update.retry") }}</v-btn>
          <v-btn id="update-later" size="x-large" variant="tonal" color="primary" @click="emit('later')">{{ readText("update.later") }}</v-btn>
        </div>
      </template>
    </div>
  </v-card>
</template>

<style scoped>
.update-card-body { display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
.update-card-actions { display: flex; gap: 16px; flex-wrap: wrap; }
</style>
