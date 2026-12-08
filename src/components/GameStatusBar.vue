<script setup lang="ts">
import { readSubjectText, readText, type SubjectCode } from "../helpers/readText";
import type { TextKey } from "../locales/fr";
import type { ExerciseDotState } from "../types/gameFrame";

const props = defineProps<{
  subject: SubjectCode;
  gameName: string;
  level: number;
  dotStates: ExerciseDotState[];
}>();

const levels = [1, 2, 3, 4, 5];
const dotLabelKeys: Record<ExerciseDotState, TextKey> = {
  succeeded: "gameFrame.dotSucceeded",
  missed: "gameFrame.dotMissed",
  current: "gameFrame.dotCurrent",
  to_come: "gameFrame.dotToCome",
};

function levelState(step: number): "done" | "current" | "locked" {
  if (step < props.level) return "done";
  return step === props.level ? "current" : "locked";
}
function levelLabelKey(step: number): TextKey {
  const keys: Record<string, TextKey> = { done: "gameFrame.levelDone", current: "gameFrame.levelCurrent", locked: "gameFrame.levelLocked" };
  return keys[levelState(step)];
}
</script>

<template>
  <section id="game-status-bar" class="status-bar" :style="{ '--subject-color': `rgb(var(--v-theme-${subject}))` }">
    <div class="status-title">
      <span id="game-title" class="eyebrow">{{ readText("gameFrame.title", { subject: readSubjectText(subject, "title"), game: gameName }).toUpperCase() }}</span>
      <strong id="game-level-name" class="level-name">{{ readText("gameFrame.level", { level, name: readText(`level.name.${level}` as TextKey) }) }}</strong>
    </div>
    <div class="status-progress">
      <div id="game-dots" class="dots" role="list" :aria-label="readText('gameFrame.dotsLabel')">
        <span v-for="(state, index) in dotStates" :key="index" class="dot" :class="state" role="listitem" :aria-label="readText(dotLabelKeys[state])" />
      </div>
      <slot name="progress" />
    </div>
    <div id="game-level-chips" class="chips" role="list" :aria-label="readText('gameFrame.levelsLabel')">
      <span v-for="step in levels" :key="step" class="chip" :class="levelState(step)" role="listitem" :aria-label="readText(levelLabelKey(step), { level: step })">{{ step }}</span>
    </div>
  </section>
</template>

<style scoped>
.status-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 24px; border-radius: 24px; background: rgb(var(--v-theme-surface)); }
.status-title { display: flex; flex-direction: column; }
.eyebrow { font-size: 0.85rem; font-weight: 700; letter-spacing: 0.08em; color: rgb(var(--v-theme-ink-soft)); }
.level-name { font-size: 1.6rem; color: rgb(var(--v-theme-primary)); }
.status-progress { display: flex; flex-direction: column; align-items: center; gap: 8px; font-weight: 700; color: rgb(var(--v-theme-ink-soft)); }
.dots { display: flex; gap: 8px; }
.dot { width: 16px; height: 16px; border-radius: 50%; background: rgb(var(--v-theme-surface-variant)); }
.dot.succeeded { background: rgb(var(--v-theme-success)); }
.dot.missed { background: rgb(var(--v-theme-warning)); }
.dot.current { background: rgb(var(--v-theme-surface)); border: 3px solid var(--subject-color); }
.chips { display: flex; gap: 8px; }
.chip { width: 44px; height: 44px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 800; color: rgb(var(--v-theme-ink-soft)); border: 2px dashed rgba(var(--v-theme-ink-soft), 0.4); }
.chip.done { background: color-mix(in srgb, var(--subject-color) 18%, white); color: var(--subject-color); border: none; }
.chip.current { background: var(--subject-color); color: rgb(var(--v-theme-surface)); border: none; }
</style>
