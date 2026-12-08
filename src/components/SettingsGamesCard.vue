<script setup lang="ts">
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";
import type { GameSetting } from "../types/settings";
import SettingsCard from "./SettingsCard.vue";

const games = defineModel<GameSetting[]>("games", { required: true });

function readGameLabel(game: GameSetting): string {
  return readText("settingsWiring.gameLabel", {
    subject: readText(`subject.${game.matiere}.title` as TextKey),
    game: game.nom,
  });
}

function toggleGame(code: string, enabled: boolean): void {
  games.value = games.value.map((game) => (game.code === code ? { ...game, enabled } : game));
}
</script>

<template>
  <SettingsCard :title="readText('settingsPage.games.title')" color="mots">
    <div class="games-grid">
      <v-checkbox v-for="game in games" :id="`settings-game-${game.code}`" :key="game.code" :label="readGameLabel(game)" :model-value="game.enabled" color="primary" hide-details @update:model-value="toggleGame(game.code, $event === true)" />
    </div>
  </SettingsCard>
</template>

<style scoped>
.games-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); column-gap: 12px; }
</style>
