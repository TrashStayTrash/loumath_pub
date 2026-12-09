<script setup lang="ts">
import { readText } from "../helpers/readText";
import type { SubjectCode } from "../helpers/readText";
import CrownBadge from "./CrownBadge.vue";
import StarBadge from "./StarBadge.vue";
import SubjectTabs from "./SubjectTabs.vue";

defineProps<{ crownTotal: number; starTotal: number; activeSubject: SubjectCode | null }>();
</script>

<template>
  <v-app-bar flat color="surface" height="80">
    <router-link to="/" class="brand">{{ readText("app.name") }}</router-link>
    <v-spacer />
    <SubjectTabs :active-subject="activeSubject" />
    <v-spacer />
    <CrownBadge id="subject-crown-total" :count="crownTotal" highlighted />
    <StarBadge id="subject-star-total" :count="starTotal" class="ml-3" :aria-label="readText('home.totalStars', { count: starTotal })" />
    <v-btn id="subject-settings" icon="mdi-cog-outline" variant="tonal" color="primary" size="large" class="mx-4" :aria-label="readText('subjectView.settingsLabel')" to="/parametres" />
  </v-app-bar>
</template>

<style scoped>
.brand { font-family: "Fredoka Variable", sans-serif; font-size: 2rem; font-weight: 700; margin-left: 24px; text-decoration: none; color: rgb(var(--v-theme-nombres)); }
@media (max-width: 700px) { .brand { display: none; } }
</style>
