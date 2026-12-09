<script setup lang="ts">
import { computed } from "vue";
import { readText } from "../../helpers/readText";

const MINIMUM_SLOT_WIDTH_PIXELS = 44;

const props = defineProps<{
  maximum: number;
  tickStep: number;
  labels: number[];
  placedValue: number | null;
}>();

const emit = defineEmits<{ slotTap: [value: number]; slotDrop: [value: number] }>();

const slotValues = computed(() => {
  const values: number[] = [];
  for (let value = 0; value <= props.maximum; value += props.tickStep) values.push(value);
  return values;
});
const trackWidth = computed(() => `${slotValues.value.length * MINIMUM_SLOT_WIDTH_PIXELS}px`);
</script>

<template>
  <div id="droite-numerique-scroll" class="number-line-scroll">
    <div
      id="droite-numerique-line"
      class="number-line"
      role="group"
      :aria-label="readText('droiteNumerique.lineLabel', { maximum })"
      :style="{ minWidth: trackWidth }"
    >
      <button
        v-for="value in slotValues"
        :id="`droite-numerique-slot-${value}`"
        :key="value"
        type="button"
        class="number-line-slot"
        :aria-label="placedValue === value
          ? readText('droiteNumerique.slotFilledLabel', { number: value })
          : readText('droiteNumerique.slotLabel', { number: value })"
        @click="emit('slotTap', value)"
        @dragover.prevent
        @drop.prevent="emit('slotDrop', value)"
      >
        <span class="number-line-marker" :class="{ 'number-line-marker-filled': placedValue === value }">
          {{ placedValue === value ? value : "" }}
        </span>
        <span class="number-line-tick" :class="{ 'number-line-tick-long': labels.includes(value) }"></span>
        <span class="number-line-label">{{ labels.includes(value) ? value : "" }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.number-line-scroll { width: 100%; overflow-x: auto; padding-bottom: 8px; }
.number-line { position: relative; display: flex; width: 100%; }
.number-line::after { content: ""; position: absolute; left: 0; right: 0; bottom: 38px; height: 8px; border-radius: 4px; background: rgb(var(--v-theme-primary)); }
.number-line-slot { position: relative; z-index: 1; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; min-height: 200px; padding: 0; background: transparent; border: 0; touch-action: manipulation; }
.number-line-marker { display: flex; align-items: center; justify-content: center; min-width: 52px; min-height: 64px; font-size: 2rem; font-weight: 900; border-radius: 20px; }
.number-line-marker-filled { background: rgba(var(--v-theme-nombres), 0.15); color: rgb(var(--v-theme-nombres)); border: 4px solid rgb(var(--v-theme-nombres)); }
.number-line-tick { width: 6px; height: 28px; border-radius: 3px; background: rgb(var(--v-theme-primary)); }
.number-line-tick-long { height: 52px; }
.number-line-label { min-height: 2rem; font-size: 1.5rem; font-weight: 800; color: rgb(var(--v-theme-primary)); }
.number-line-slot:focus-visible { outline: 3px solid rgb(var(--v-theme-info)); border-radius: 12px; }
</style>
