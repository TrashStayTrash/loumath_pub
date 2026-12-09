<script setup lang="ts">
import { readText } from "../../helpers/readText";

const props = defineProps<{
  sequence: number[];
  gapPositions: number[];
  placed: (number | null)[];
}>();

const emit = defineEmits<{ slotTap: [gapIndex: number]; slotDrop: [gapIndex: number] }>();

function gapIndexOf(position: number): number {
  return props.gapPositions.indexOf(position);
}
</script>

<template>
  <div id="suites-sequence" class="suites-sequence" role="group" :aria-label="readText('suites.sequenceLabel')">
    <template v-for="(value, position) in sequence" :key="position">
      <button
        v-if="gapIndexOf(position) >= 0"
        :id="`suites-slot-${gapIndexOf(position)}`"
        type="button"
        class="suites-tile suites-slot"
        :class="{ 'suites-slot-filled': placed[gapIndexOf(position)] !== null }"
        :aria-label="placed[gapIndexOf(position)] === null
          ? readText('suites.slotLabel', { position: gapIndexOf(position) + 1 })
          : readText('suites.slotFilledLabel', { number: placed[gapIndexOf(position)] as number, position: gapIndexOf(position) + 1 })"
        @click="emit('slotTap', gapIndexOf(position))"
        @dragover.prevent
        @drop.prevent="emit('slotDrop', gapIndexOf(position))"
      >
        {{ placed[gapIndexOf(position)] ?? "" }}
      </button>
      <div v-else class="suites-tile suites-fixed">{{ value }}</div>
    </template>
  </div>
</template>

<style scoped>
.suites-sequence { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; width: 100%; max-width: 1400px; padding: 24px; border-radius: 32px; background: rgba(var(--v-theme-nombres), 0.08); }
.suites-tile { display: flex; align-items: center; justify-content: center; min-width: 96px; min-height: 120px; padding: 0 12px; font-size: clamp(1.75rem, 4vw, 3rem); font-weight: 900; border-radius: 28px; }
.suites-fixed { background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); }
.suites-slot { touch-action: manipulation; border: 4px dashed rgb(var(--v-theme-info)); background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-nombres)); }
.suites-slot-filled { border-style: solid; }
@media (max-width: 600px) {
  .suites-sequence { gap: 8px; padding: 12px; }
  .suites-tile { min-width: 56px; min-height: 80px; border-radius: 20px; }
}
</style>
