<script setup lang="ts">
import { readText } from "../../helpers/readText";

defineProps<{ idPrefix: string; label: string; valueText: string }>();
defineEmits<{ less: []; more: [] }>();
</script>

<template>
  <div :id="`${idPrefix}-stepper`" class="hand-stepper">
    <v-btn :id="`${idPrefix}-less`" icon="mdi-minus" size="x-large" variant="tonal" color="primary" :aria-label="readText('heure.less')" @click="$emit('less')" />
    <div class="hand-stepper-text">
      <span class="hand-stepper-label text-secondary">{{ label }}</span>
      <span v-if="valueText" class="hand-stepper-value text-ink">{{ valueText }}</span>
    </div>
    <v-btn :id="`${idPrefix}-more`" icon="mdi-plus" size="x-large" variant="tonal" color="primary" :aria-label="readText('heure.more')" @click="$emit('more')" />
  </div>
</template>

<style scoped>
.hand-stepper { display: flex; align-items: center; justify-content: center; gap: 16px; }
.hand-stepper-text { display: flex; flex-direction: column; align-items: center; min-width: 150px; }
.hand-stepper-label { font-size: 1.5rem; font-weight: 800; text-align: center; }
.hand-stepper-value { font-size: 2rem; font-weight: 800; }
</style>
