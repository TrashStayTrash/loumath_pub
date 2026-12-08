<script setup lang="ts">
import { readSubjectText, readText, type SubjectCode } from "../helpers/readText";
import CrownBadge from "./CrownBadge.vue";

defineProps<{ activeSubject: SubjectCode; crownTotal: number }>();
const subjectCodes: SubjectCode[] = ["nombres", "lettres", "mots", "anglais"];
</script>

<template>
  <v-app-bar id="game-header" flat color="surface" height="80">
    <router-link to="/" class="brand">{{ readText("app.name") }}</router-link>
    <v-spacer />
    <nav id="game-subject-tabs" class="subject-tabs" :aria-label="readText('gameFrame.subjectTabs')">
      <v-btn
        v-for="code in subjectCodes"
        :id="`game-tab-${code}`"
        :key="code"
        :to="`/matiere/${code}`"
        :color="code === activeSubject ? code : undefined"
        :variant="code === activeSubject ? 'flat' : 'text'"
        size="large"
        rounded="xl"
      >{{ readSubjectText(code, "title") }}</v-btn>
    </nav>
    <v-spacer />
    <CrownBadge id="game-crown-total" :count="crownTotal" highlighted />
    <v-btn id="game-settings" icon="mdi-cog-outline" variant="tonal" color="primary" size="large" class="mx-4" :aria-label="readText('gameFrame.settingsLabel')" to="/parametres" />
  </v-app-bar>
</template>

<style scoped>
.brand { font-family: "Fredoka Variable", sans-serif; font-size: 2rem; font-weight: 700; margin-left: 24px; text-decoration: none; color: rgb(var(--v-theme-nombres)); }
.subject-tabs { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: 28px; background: rgb(var(--v-theme-surface-variant)); }
@media (max-width: 700px) { .brand { display: none; } }
</style>
