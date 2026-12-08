<script setup lang="ts">
defineProps<{ count: number; highlighted?: boolean }>();
</script>

<template>
  <v-chip
    :color="highlighted ? 'crown-soft' : 'surface-variant'"
    :text-color="highlighted ? 'crown-ink' : 'ink-soft'"
    size="large"
    class="crown-badge"
  >
    <v-icon icon="mdi-crown" color="crown" start />
    <strong>{{ count }}</strong>
  </v-chip>
</template>
