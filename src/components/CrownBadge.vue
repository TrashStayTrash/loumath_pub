<script setup lang="ts">
defineProps<{ count: number; highlighted?: boolean }>();
</script>

<template>
  <v-chip
    :color="highlighted ? 'crown-soft' : 'surface-variant'"
    size="x-large"
    :class="['crown-badge', highlighted ? 'crown-badge-earned' : 'crown-badge-empty']"
  >
    <v-icon icon="mdi-crown" :color="highlighted ? 'crown' : 'ink-soft'" size="36" start />
    <strong class="crown-badge-count">{{ count }}</strong>
  </v-chip>
</template>

<style scoped>
.crown-badge {
  flex-shrink: 0;
  min-height: 48px;
  padding-inline: 16px;
}

.crown-badge-count {
  font-size: 1.75rem;
  line-height: 1;
  font-weight: 800;
}

.crown-badge-earned {
  color: rgb(var(--v-theme-crown-ink));
  border: 2px solid rgb(var(--v-theme-crown));
}

.crown-badge-empty {
  color: rgb(var(--v-theme-ink));
  border: 2px solid rgb(var(--v-theme-ink-soft));
}
</style>
