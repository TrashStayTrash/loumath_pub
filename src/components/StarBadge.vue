<script setup lang="ts">
defineProps<{ count: number }>();
</script>

<template>
  <v-chip color="crown-soft" size="x-large" class="star-badge">
    <v-icon icon="mdi-star" color="warning" size="32" start />
    <strong class="star-badge-count">{{ count }}</strong>
  </v-chip>
</template>

<style scoped>
.star-badge { flex-shrink: 0; min-height: 48px; padding-inline: 14px; color: rgb(var(--v-theme-crown-ink)); border: 2px solid rgb(var(--v-theme-crown)); }
.star-badge-count { font-size: 1.5rem; line-height: 1; font-weight: 800; }
</style>
