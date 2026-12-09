<script setup lang="ts">
defineProps<{
  id: string;
  label: string;
  text: string;
  isFaceUp: boolean;
  isFound: boolean;
}>();

defineEmits<{ pick: [] }>();
</script>

<template>
  <button :id="id" type="button" class="memoire-card" :class="{ 'memoire-card-up': isFaceUp || isFound }" :aria-label="label" @click="$emit('pick')">
    <span class="memoire-card-inner">
      <span class="memoire-card-face memoire-card-back">?</span>
      <span class="memoire-card-face memoire-card-front" :class="{ 'memoire-card-found': isFound }">{{ text }}</span>
    </span>
  </button>
</template>

<style scoped>
.memoire-card { width: 100%; min-height: 96px; aspect-ratio: 1 / 1; padding: 0; border: 0; background: none; cursor: pointer; perspective: 600px; }
.memoire-card-inner { position: relative; display: block; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform 0.35s; }
.memoire-card-up .memoire-card-inner { transform: rotateY(180deg); }
.memoire-card-face { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; border-radius: 20px; font-weight: 800; backface-visibility: hidden; }
.memoire-card-back { font-size: 2.5rem; color: rgb(var(--v-theme-on-primary)); background: repeating-linear-gradient(45deg, rgb(var(--v-theme-primary)) 0 12px, rgb(var(--v-theme-secondary) / 0.55) 12px 24px); box-shadow: 0 6px 0 rgb(var(--v-theme-ink)); }
.memoire-card-front { transform: rotateY(180deg); padding: 4px; font-size: clamp(1.4rem, 4vw, 2.25rem); text-align: center; color: rgb(var(--v-theme-ink)); background: rgb(var(--v-theme-surface)); border: 4px solid rgb(var(--v-theme-primary)); }
.memoire-card-found { color: rgb(var(--v-theme-on-success)); background: rgb(var(--v-theme-success)); border-color: rgb(var(--v-theme-success)); }
@media (prefers-reduced-motion: reduce) {
  .memoire-card-inner { transition: none; }
}
</style>
