<script setup lang="ts">
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";

const yearOptions: ReadonlyArray<{ year: number; labelKey: TextKey }> = [
  { year: 1, labelKey: "year.short.1" },
  { year: 2, labelKey: "year.short.2" },
  { year: 3, labelKey: "year.short.3" },
  { year: 4, labelKey: "year.short.4" },
  { year: 5, labelKey: "year.short.5" },
  { year: 6, labelKey: "year.short.6" },
];

defineProps<{
  idPrefix: string;
  selectedYear: number | null;
}>();

defineEmits<{ select: [year: number] }>();
</script>

<template>
  <div :id="`${idPrefix}-year-buttons`" class="year-buttons">
    <v-btn
      v-for="option in yearOptions"
      :id="`${idPrefix}-year-${option.year}`"
      :key="option.year"
      class="year-button"
      size="x-large"
      rounded="xl"
      :color="selectedYear === option.year ? 'primary' : undefined"
      :variant="selectedYear === option.year ? 'flat' : 'tonal'"
      :aria-pressed="selectedYear === option.year"
      @click="$emit('select', option.year)"
    >
      {{ readText(option.labelKey) }}
    </v-btn>
  </div>
</template>

<style scoped>
.year-buttons {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.year-button {
  min-height: 80px;
  font-family: "Fredoka Variable", sans-serif;
  font-size: 1.75rem;
  font-weight: 700;
}
</style>
