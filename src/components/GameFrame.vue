<script setup lang="ts">
import { readText, type SubjectCode } from "../helpers/readText";
import GameFrameHeader from "./GameFrameHeader.vue";
import type { ExerciseDotState } from "../types/gameFrame";
import CrownBadge from "./CrownBadge.vue";
import GameStatusBar from "./GameStatusBar.vue";

defineProps<{
  subject: SubjectCode;
  gameName: string;
  level: number;
  dotStates: ExerciseDotState[];
  crownTotal: number;
  starTotal: number;
  gameCrowns: number;
  currentExercise: number;
  successCount: number;
}>();
</script>

<template>
  <GameFrameHeader :active-subject="subject" :crown-total="crownTotal" :star-total="starTotal" />
  <v-main>
    <div class="frame-page">
      <GameStatusBar :subject="subject" :game-name="gameName" :level="level" :dot-states="dotStates">
        <template #progress>
          <span id="game-progress">{{ readText("gameFrame.progress", { current: currentExercise, success: successCount }) }}</span>
        </template>
      </GameStatusBar>
      <CrownBadge id="game-crowns" class="game-crowns" :count="gameCrowns" :highlighted="gameCrowns > 0" :aria-label="readText('gameFrame.gameCrowns')" />
      <div id="game-card" class="game-card"><slot /></div>
    </div>
  </v-main>
</template>

<style scoped>
.frame-page { display: flex; flex-direction: column; gap: 24px; padding: 24px; max-width: 1200px; margin: 0 auto; }
.game-crowns { align-self: flex-end; }
.game-card { min-height: 480px; padding: 32px; border-radius: 40px; background: rgb(var(--v-theme-surface)); display: flex; flex-direction: column; align-items: center; justify-content: center; }
@media (max-width: 600px) { .frame-page { padding: 12px; } .game-card { padding: 16px; border-radius: 24px; } }
</style>
