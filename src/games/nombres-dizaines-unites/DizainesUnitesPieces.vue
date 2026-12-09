<script setup lang="ts">
import { readText } from "../../helpers/readText";

export type PieceKind = "hundred" | "ten" | "unit";

defineProps<{ hundreds: number; tens: number; units: number }>();
const emit = defineEmits<{ remove: [kind: PieceKind] }>();
</script>

<template>
  <div id="dizaines-unites-pieces" class="pieces">
    <button
      v-for="index in hundreds"
      :key="`hundred-${index}`"
      type="button"
      class="piece piece-hundred"
      :aria-label="readText('dizainesUnites.removeHundred')"
      @click="emit('remove', 'hundred')"
    />
    <button
      v-for="index in tens"
      :key="`ten-${index}`"
      type="button"
      class="piece piece-ten"
      :aria-label="readText('dizainesUnites.removeTen')"
      @click="emit('remove', 'ten')"
    />
    <button
      v-for="index in units"
      :key="`unit-${index}`"
      type="button"
      class="piece piece-unit"
      :aria-label="readText('dizainesUnites.removeUnit')"
      @click="emit('remove', 'unit')"
    />
  </div>
</template>

<style scoped>
.pieces { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: center; gap: 16px; width: 100%; }
.piece { padding: 0; cursor: pointer; touch-action: manipulation; border: 3px solid rgb(var(--v-theme-nombres)); background-color: rgba(var(--v-theme-nombres), 0.25); }
.piece-unit { width: 40px; height: 40px; border-radius: 8px; }
.piece-ten { width: 40px; height: 160px; border-radius: 8px; background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 15px, rgb(var(--v-theme-nombres)) 15px, rgb(var(--v-theme-nombres)) 16px); }
.piece-hundred { width: 160px; height: 160px; border-radius: 12px; background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 15px, rgb(var(--v-theme-nombres)) 15px, rgb(var(--v-theme-nombres)) 16px), repeating-linear-gradient(to right, transparent 0, transparent 15px, rgb(var(--v-theme-nombres)) 15px, rgb(var(--v-theme-nombres)) 16px); }
@media (max-width: 600px) {
  .pieces { gap: 8px; }
  .piece-unit { width: 32px; height: 32px; }
  .piece-ten { width: 32px; height: 128px; }
  .piece-hundred { width: 128px; height: 128px; }
}
</style>
