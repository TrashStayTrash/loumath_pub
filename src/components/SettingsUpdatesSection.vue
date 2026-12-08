<script setup lang="ts">
import type { UpdateCardState } from "../types/update";
import { readText } from "../helpers/readText";
import UpdateCard from "./UpdateCard.vue";

defineProps<{ state: UpdateCardState; version?: string; percent?: number | null; isChecking?: boolean }>();
const hasConsent = defineModel<boolean>("hasConsent", { default: false });
defineEmits<{ check: []; install: []; later: []; cancel: []; retry: [] }>();
</script>

<template>
  <section id="settings-updates">
    <h2 class="settings-section-title">{{ readText("update.title") }}</h2>
    <div id="settings-update-slot" class="settings-update-list">
      <UpdateCard
        v-model:has-consent="hasConsent"
        :state="state"
        :version="version"
        :percent="percent"
        :is-checking="isChecking"
        @check="$emit('check')"
        @install="$emit('install')"
        @later="$emit('later')"
        @cancel="$emit('cancel')"
        @retry="$emit('retry')"
      />
    </div>
  </section>
</template>

<style scoped>
.settings-section-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.75rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
.settings-update-list { display: flex; flex-direction: column; gap: 16px; max-width: var(--max-width-form-content); }
</style>
