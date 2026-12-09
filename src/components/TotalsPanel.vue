<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ crownTotal: number; starTotal: number }>();
</script>

<template>
  <aside id="home-totals" class="totals">
    <div id="home-total-crowns" class="total total-crown" role="img" :aria-label="readText('home.totalCrowns', { count: crownTotal })">
      <span class="total-badge total-badge-crown"><v-icon icon="mdi-crown" color="crown" size="96" /></span>
      <strong class="total-count total-count-crown">{{ crownTotal }}</strong>
    </div>
    <div id="home-total-stars" class="total total-star" role="img" :aria-label="readText('home.totalStars', { count: starTotal })">
      <span class="total-badge total-badge-star"><v-icon icon="mdi-star" color="warning" size="60" /></span>
      <strong class="total-count total-count-star">{{ starTotal }}</strong>
    </div>
  </aside>
</template>

<style scoped>
.totals { display: flex; align-items: flex-end; justify-content: center; gap: 24px; }
.total { display: flex; flex-direction: column; align-items: center; gap: 8px; }
/* Same look as the crown badge and the courage star chip of the games: soft yellow background, yellow border, dark gold number. */
.total-badge { display: flex; align-items: center; justify-content: center; border-radius: 50%; background: rgb(var(--v-theme-crown-soft)); border: 3px solid rgb(var(--v-theme-crown)); }
.total-badge-crown { width: 128px; height: 128px; }
.total-badge-star { width: 84px; height: 84px; }
.total-count { line-height: 1; font-weight: 800; color: rgb(var(--v-theme-crown-ink)); font-family: "Fredoka Variable", sans-serif; }
.total-count-crown { font-size: 3.25rem; }
.total-count-star { font-size: 2.25rem; }
@media (max-width: 600px) {
  .total-badge-crown { width: 96px; height: 96px; }
  .total-badge-crown :deep(.v-icon) { font-size: 64px; }
  .total-badge-star { width: 64px; height: 64px; }
  .total-badge-star :deep(.v-icon) { font-size: 40px; }
  .total-count-crown { font-size: 2.5rem; }
  .total-count-star { font-size: 1.75rem; }
}
</style>
