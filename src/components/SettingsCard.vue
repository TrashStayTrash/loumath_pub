<script setup lang="ts">
defineProps<{ title: string; color: string }>();
</script>

<template>
  <v-card rounded="xl" color="surface" elevation="2" class="settings-card pa-4 pa-sm-6">
    <h2 :class="`text-h5 font-weight-bold mb-3 text-${color}`">{{ title }}</h2>
    <slot />
  </v-card>
</template>

<style scoped>
.settings-card { height: 100%; }
</style>
