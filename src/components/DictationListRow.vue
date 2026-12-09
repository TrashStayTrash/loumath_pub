<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ id: string; title: string; wordCount: number; isPrimary: boolean }>();
defineEmits<{ choosePrimary: []; rename: []; editWords: []; remove: [] }>();
</script>

<template>
  <v-card :id="id" rounded="xl" color="surface" elevation="2" class="pa-4">
    <div class="list-row-head">
      <h3 class="text-h6 font-weight-bold">{{ title }}</h3>
      <v-chip v-if="isPrimary" color="primary" variant="flat" size="large" prepend-icon="mdi-star">{{ readText("dictationLists.primaryBadge") }}</v-chip>
      <span class="text-body-2 text-ink-soft">{{ readText("dictationLists.wordCount", { count: wordCount }) }}</span>
    </div>
    <div class="list-row-actions mt-3">
      <v-btn v-if="!isPrimary" variant="tonal" color="primary" size="large" rounded="lg" @click="$emit('choosePrimary')">{{ readText("dictationLists.choosePrimary") }}</v-btn>
      <v-btn variant="tonal" size="large" rounded="lg" @click="$emit('rename')">{{ readText("dictationLists.rename") }}</v-btn>
      <v-btn variant="tonal" size="large" rounded="lg" @click="$emit('editWords')">{{ readText("dictationLists.editWords") }}</v-btn>
      <v-btn variant="text" color="error" size="large" rounded="lg" @click="$emit('remove')">{{ readText("dictationLists.delete") }}</v-btn>
    </div>
  </v-card>
</template>

<style scoped>
.list-row-head { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.list-row-actions { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
