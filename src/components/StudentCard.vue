<script setup lang="ts">
defineEmits<{ select: [] }>();
defineProps<{
  id: string;
  firstName: string;
  yearLabel: string;
}>();
</script>

<template>
  <v-card :id="`student-card-${id}`" class="student-card pa-6 text-center" rounded="xl" elevation="0" role="button" tabindex="0" @click="$emit('select')" @keydown.enter="$emit('select')">
    <div class="first-name text-ink">{{ firstName }}</div>
    <div class="text-h6 text-ink-soft">{{ yearLabel }}</div>
  </v-card>
</template>

<style scoped>
.student-card {
  border: 4px solid rgba(var(--v-theme-primary), 0.15);
  cursor: pointer;
  min-height: 160px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.first-name {
  font-family: "Fredoka Variable", sans-serif;
  font-weight: 700;
  font-size: 2.5rem;
}
</style>
