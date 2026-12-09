<script setup lang="ts">
import { readSubjectText, readText, type SubjectCode } from "../helpers/readText";

defineProps<{ activeSubject: SubjectCode | null }>();
const subjectCodes: SubjectCode[] = ["nombres", "lettres", "mots", "anglais"];
</script>

<template>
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
</template>

<style scoped>
.subject-tabs { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; padding: 4px; border-radius: 28px; background: rgb(var(--v-theme-surface-variant)); }
@media (max-width: 700px) { .subject-tabs { flex-wrap: nowrap; } .subject-tabs :deep(.v-btn) { min-width: 0; padding: 0 10px; font-size: 0.85rem; } }
</style>
