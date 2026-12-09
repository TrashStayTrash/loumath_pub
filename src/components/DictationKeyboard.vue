<script setup lang="ts">
import { computed } from "vue";
import { readText } from "../helpers/readText";
import { APOSTROPHE_CHARACTER, SPACE_CHARACTER, isFixedCharacter } from "../helpers/dictationAnswer";
import { KEYBOARD_ROWS, keyIdOf } from "../helpers/keyboardLayout";

const props = defineProps<{
  /** Levels 1 to 3: the space and the apostrophe are placed by the game, so their keys are hidden. */
  hasAutomaticFixedCharacters: boolean;
  canErase: boolean;
}>();

const emit = defineEmits<{ press: [key: string]; erase: [] }>();

const visibleRows = computed(() =>
  KEYBOARD_ROWS.map((row) => row.filter((key) => !(props.hasAutomaticFixedCharacters && isFixedCharacter(key)))),
);

function labelOf(key: string): string {
  if (key === "-") return readText("miniDictee.hyphenLabel");
  if (key === SPACE_CHARACTER) return readText("miniDictee.spaceLabel");
  if (key === APOSTROPHE_CHARACTER) return readText("miniDictee.apostropheLabel");
  return readText("miniDictee.keyLabel", { letter: key });
}
</script>

<template>
  <div id="mini-dictee-keyboard" class="dictee-keyboard" role="group" :aria-label="readText('miniDictee.keyboardLabel')">
    <div v-for="(row, rowIndex) in visibleRows" :key="rowIndex" class="dictee-row">
      <button
        v-for="key in row"
        :id="`mini-dictee-key-${keyIdOf(key)}`"
        :key="key"
        type="button"
        class="dictee-key"
        :class="{ 'dictee-key-wide': key === SPACE_CHARACTER }"
        :aria-label="labelOf(key)"
        @click="emit('press', key)"
      >
        <v-icon v-if="key === SPACE_CHARACTER" icon="mdi-keyboard-space" />
        <template v-else>{{ key }}</template>
      </button>
      <button v-if="rowIndex === visibleRows.length - 1" id="mini-dictee-erase" type="button" class="dictee-key dictee-erase" :disabled="!canErase" :aria-label="readText('miniDictee.erase')" @click="emit('erase')">
        <v-icon icon="mdi-backspace-outline" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.dictee-keyboard { display: flex; flex-direction: column; align-items: center; gap: 12px; width: 100%; }
.dictee-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.dictee-key { min-width: 80px; min-height: 80px; font-size: 2.25rem; font-weight: 900; border-radius: 24px; cursor: pointer; touch-action: manipulation; user-select: none; background: rgba(var(--v-theme-mots), 0.15); color: rgb(var(--v-theme-ink)); border: 4px solid rgba(var(--v-theme-mots), 0.3); transition: transform 0.15s; }
.dictee-key-wide { min-width: 160px; }
.dictee-key:active { transform: scale(0.94); }
.dictee-key:disabled { opacity: 0.5; cursor: default; }
.dictee-erase { background: rgba(var(--v-theme-error), 0.15); border-color: rgba(var(--v-theme-error), 0.3); }
@media (max-width: 600px) {
  .dictee-row { gap: 6px; }
  .dictee-key { min-width: 44px; min-height: 56px; padding: 0; font-size: 1.5rem; border-radius: 14px; }
  .dictee-key-wide { min-width: 88px; }
}
@media (prefers-reduced-motion: reduce) { .dictee-key { transition: none; } .dictee-key:active { transform: none; } }
</style>
