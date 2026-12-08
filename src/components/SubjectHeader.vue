<script setup lang="ts">
import { readText } from "../helpers/readText";
import CrownBadge from "./CrownBadge.vue";

defineProps<{ crownTotal: number }>();
</script>

<template>
  <v-app-bar flat color="surface" height="80">
    <router-link to="/" class="brand">{{ readText("app.name") }}</router-link>
    <v-spacer />
    <CrownBadge id="subject-crown-total" :count="crownTotal" highlighted />
    <v-btn id="subject-settings" icon="mdi-cog-outline" variant="tonal" color="primary" size="large" class="mx-4" :aria-label="readText('subjectView.settingsLabel')" />
  </v-app-bar>
</template>

<style scoped>
.brand { font-family: "Fredoka Variable", sans-serif; font-size: 2rem; font-weight: 700; margin-left: 24px; text-decoration: none; color: rgb(var(--v-theme-nombres)); }
</style>
