<script setup lang="ts">
import { computed } from "vue";
import { englishImageUrl } from "../helpers/englishImageUrl";
import type { EnglishImage } from "../data/english/englishTypes";

const props = defineProps<{ image: EnglishImage; label: string }>();

const url = computed(() => (props.image.kind === "openmoji" ? englishImageUrl(props.image.file) : null));
</script>

<template>
  <img v-if="image.kind === 'openmoji'" class="english-image" :src="url ?? undefined" :alt="label" draggable="false" />
  <span v-else-if="image.kind === 'color'" class="english-image english-image-color" role="img" :aria-label="label" :style="{ background: image.colorValue }" />
  <span v-else class="english-image english-image-number" role="img" :aria-label="label">{{ image.value }}</span>
</template>

<style scoped>
.english-image { display: flex; align-items: center; justify-content: center; width: 80%; height: 80%; max-width: 160px; max-height: 160px; object-fit: contain; }
.english-image-color { border-radius: 50%; border: 4px solid rgb(var(--v-theme-ink)); }
.english-image-number { font-size: clamp(2rem, 6vw, 4rem); font-weight: 800; color: rgb(var(--v-theme-ink)); }
</style>
