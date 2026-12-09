<script setup lang="ts">
import { computed } from "vue";
import type { CreditStatus } from "../data/credits/creditTypes";
import { readText } from "../helpers/readText";

const props = defineProps<{
  name: string;
  sourceLink: string;
  description: string;
  detail: string;
  licence: string;
  status: CreditStatus;
}>();

const statusColors = { open: "primary", exception: "secondary" } as const;
const isLink = computed(() => props.sourceLink.startsWith("https://"));
</script>

<template>
  <v-sheet color="surface-variant" rounded="xl" class="entry pa-4 pa-md-5">
    <a v-if="isLink" :href="sourceLink" target="_blank" rel="noopener noreferrer" class="entry-name text-h6 font-weight-bold text-primary" :aria-label="readText('credits.openSource', { name })">{{ name }}</a>
    <span v-else class="entry-name text-h6 font-weight-bold text-ink">{{ name }}</span>
    <div>
      <div class="text-body-1 font-weight-bold text-ink">{{ description }}</div>
      <div class="text-body-2 text-ink-soft">{{ detail }}</div>
    </div>
    <div><v-chip variant="outlined" color="primary" size="large" class="font-weight-bold">{{ licence }}</v-chip></div>
    <div><v-chip variant="tonal" :color="statusColors[status]" size="large" class="font-weight-bold">{{ readText(`credits.status.${status}`) }}</v-chip></div>
  </v-sheet>
</template>

<style scoped>
.entry { display: grid; grid-template-columns: 1fr; gap: 8px 16px; align-items: center; }
.entry-name { overflow-wrap: anywhere; }
@media (min-width: 960px) {
  .entry { grid-template-columns: minmax(160px, 1fr) minmax(0, 2fr) minmax(140px, 1fr) 120px; }
}
</style>
