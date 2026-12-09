<script setup lang="ts">
import EnglishImage from "../../components/EnglishImage.vue";
import MemoryCardBack from "../../components/MemoryCardBack.vue";
import { readText } from "../../helpers/readText";
import type { AnglaisMemoireCardData } from "./anglaisMemoireDeck";

defineProps<{
  id: string;
  label: string;
  card: AnglaisMemoireCardData;
  isFaceUp: boolean;
  isFound: boolean;
  isWordHidden: boolean;
}>();

defineEmits<{ pick: [] }>();
</script>

<template>
  <button :id="id" type="button" class="anglais-memoire-card" :class="{ 'anglais-memoire-card-up': isFaceUp || isFound }" :aria-label="label" @click="$emit('pick')">
    <span class="anglais-memoire-card-inner">
      <MemoryCardBack />
      <span class="anglais-memoire-card-face anglais-memoire-card-front" :class="{ 'anglais-memoire-card-found': isFound }">
        <EnglishImage v-if="card.kind === 'image'" :image="card.entry.image" :label="readText('anglaisMemoire.imageLabel')" />
        <v-icon v-else-if="isWordHidden" icon="mdi-volume-high" size="48" />
        <span v-else>{{ card.entry.word }}</span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.anglais-memoire-card { width: 100%; min-height: 96px; aspect-ratio: 1 / 1; padding: 0; border: 0; background: none; cursor: pointer; perspective: 600px; }
.anglais-memoire-card-inner { position: relative; display: block; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform 0.35s; }
.anglais-memoire-card-up .anglais-memoire-card-inner { transform: rotateY(180deg); }
.anglais-memoire-card-face { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; border-radius: 20px; font-weight: 800; backface-visibility: hidden; }
.anglais-memoire-card-front { transform: rotateY(180deg); padding: 4px; font-size: clamp(1.4rem, 4vw, 2.25rem); text-align: center; color: rgb(var(--v-theme-ink)); background: rgb(var(--v-theme-surface)); border: 4px solid rgb(var(--v-theme-primary)); }
.anglais-memoire-card-found { border-color: rgb(var(--v-theme-success)); }
@media (prefers-reduced-motion: reduce) {
  .anglais-memoire-card-inner { transition: none; }
}
</style>
