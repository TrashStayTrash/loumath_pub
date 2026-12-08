<script setup lang="ts">
defineProps<{
  id: string;
  title: string;
  description: string;
  color: string;
  badge: string;
}>();
</script>

<template>
  <v-card
    :id="`subject-card-${id}`"
    class="subject-card pa-6"
    rounded="xl"
    elevation="0"
    :style="{ '--subject-color': `var(--v-theme-${color})` }"
    role="button"
    tabindex="0"
  >
    <div class="d-flex align-center ga-6">
      <v-sheet :color="color" class="badge d-flex align-center justify-center" rounded="xl">
        <span class="badge-text text-white">{{ badge }}</span>
      </v-sheet>
      <div>
        <div class="title-text text-ink">{{ title }}</div>
        <div class="text-body-1 text-ink-soft">{{ description }}</div>
        <div :id="`subject-summary-${id}`" class="d-flex align-center ga-3 mt-2 font-weight-bold">
          <slot name="summary" />
        </div>
      </div>
    </div>
  </v-card>
</template>

<style scoped>
.subject-card {
  border: 4px solid rgba(var(--subject-color), 0.15);
  cursor: pointer;
  min-height: 160px;
}
.badge {
  width: 112px;
  height: 112px;
  flex-shrink: 0;
}
.badge-text,
.title-text {
  font-family: "Fredoka Variable", sans-serif;
  font-weight: 700;
}
.badge-text {
  font-size: 2rem;
}
.title-text {
  font-size: 2rem;
}
</style>
