<script setup lang="ts">
import EnglishImage from "../../components/EnglishImage.vue";
import type { EnglishWord } from "../../data/english/englishTypes";
import { readText } from "../../helpers/readText";

defineProps<{
  images: EnglishWord[];
  placed: Record<number, string>;
  canTakeBack: boolean;
}>();

const emit = defineEmits<{ choose: [slot: number]; drop: [slot: number]; takeBack: [slot: number] }>();
</script>

<template>
  <div id="images-et-mots-slots" class="images-et-mots-slots">
    <div v-for="(entry, slot) in images" :id="`images-et-mots-slot-${slot}`" :key="entry.word" class="images-et-mots-slot">
      <div class="images-et-mots-picture"><EnglishImage :image="entry.image" :label="entry.french" /></div>
      <div
        class="images-et-mots-dropzone"
        role="button"
        tabindex="0"
        :aria-label="readText('anglaisImages.slotLabel', { french: entry.french })"
        @click="emit('choose', slot)"
        @keydown.enter.prevent="emit('choose', slot)"
        @dragover.prevent
        @drop.prevent="emit('drop', slot)"
      >
        <button
          v-if="placed[slot] !== undefined"
          type="button"
          class="images-et-mots-placed"
          :disabled="!canTakeBack"
          :aria-label="readText('anglaisImages.placedLabel', { word: placed[slot] })"
          @click.stop="emit('takeBack', slot)"
        >{{ placed[slot] }}</button>
        <span v-else>{{ readText("anglaisImages.dropHere") }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.images-et-mots-slots { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 260px)); justify-content: center; gap: 24px; width: 100%; max-width: 1400px; }
.images-et-mots-slot { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 20px; border-radius: 32px; background: rgb(var(--v-theme-surface)); border: 4px solid rgba(var(--v-theme-anglais), 0.2); }
.images-et-mots-picture { display: flex; align-items: center; justify-content: center; width: 128px; height: 128px; border-radius: 50%; border: 6px solid rgba(var(--v-theme-primary), 0.3); }
.images-et-mots-dropzone { display: flex; align-items: center; justify-content: center; width: 100%; min-height: 72px; font-size: 1.5rem; font-weight: 800; cursor: pointer; border-radius: 24px; border: 4px dashed rgb(var(--v-theme-anglais)); color: rgb(var(--v-theme-anglais)); }
.images-et-mots-placed { min-width: 100%; min-height: 64px; font-size: 2rem; font-weight: 900; border: 0; border-radius: 20px; touch-action: manipulation; background: rgb(var(--v-theme-surface)); color: rgb(var(--v-theme-anglais)); }
@media (max-width: 600px) {
  .images-et-mots-slots { grid-template-columns: 1fr; gap: 12px; }
}
</style>
