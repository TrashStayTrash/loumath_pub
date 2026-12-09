<script setup lang="ts">
import { readText, type SubjectCode } from "../helpers/readText";
import CrownBadge from "./CrownBadge.vue";
import SettingsMenu from "./SettingsMenu.vue";
import StarBadge from "./StarBadge.vue";
import SubjectTabs from "./SubjectTabs.vue";

defineProps<{ activeSubject: SubjectCode; crownTotal: number; starTotal: number }>();
</script>

<template>
  <v-app-bar id="game-header" flat color="surface" height="80">
    <router-link to="/" class="brand">{{ readText("app.name") }}</router-link>
    <v-spacer />
    <SubjectTabs :active-subject="activeSubject" />
    <v-spacer />
    <CrownBadge id="game-crown-total" :count="crownTotal" highlighted />
    <StarBadge id="game-star-total" :count="starTotal" class="ml-3" :aria-label="readText('home.totalStars', { count: starTotal })" />
    <SettingsMenu id="game-settings" class="mx-4" :aria-label="readText('gameFrame.settingsLabel')" />
  </v-app-bar>
</template>

<style scoped>
.brand { font-family: "Fredoka Variable", sans-serif; font-size: 2rem; font-weight: 700; margin-left: 24px; text-decoration: none; color: rgb(var(--v-theme-nombres)); }
@media (max-width: 700px) { .brand { display: none; } }
</style>
