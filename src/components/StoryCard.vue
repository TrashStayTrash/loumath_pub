<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { canReadAloud, readAloud, stopReadingAloud } from "../helpers/readAloud";
import { readText } from "../helpers/readText";

const props = defineProps<{
  idPrefix: string;
  story: string;
  /** Reads the story once when it appears (level 1). */
  autoRead: boolean;
}>();

const voiceAvailable = ref(canReadAloud());
const isReading = ref(false);

function refreshVoices(): void {
  voiceAvailable.value = canReadAloud();
}

function listen(): void {
  if (!voiceAvailable.value) return;
  isReading.value = true;
  readAloud(props.story, () => { isReading.value = false; });
}

watch(() => props.story, () => {
  stopReadingAloud();
  isReading.value = false;
  if (props.autoRead) listen();
});

onMounted(() => {
  if ("speechSynthesis" in window) window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
  if (props.autoRead) listen();
});

onBeforeUnmount(() => {
  if ("speechSynthesis" in window) window.speechSynthesis.removeEventListener("voiceschanged", refreshVoices);
  stopReadingAloud();
});
</script>

<template>
  <section :id="`${idPrefix}-story`" class="story-card" :aria-label="readText('story.storyLabel')">
    <v-btn
      :id="`${idPrefix}-listen`"
      class="story-listen"
      color="primary"
      icon="mdi-volume-high"
      size="x-large"
      :disabled="!voiceAvailable"
      :loading="isReading"
      :aria-label="readText(isReading ? 'story.listening' : 'story.listenLabel')"
      :title="readText('story.listen')"
      @click="listen"
    />
    <div class="story-body">
      <p :id="`${idPrefix}-story-text`" class="story-text text-ink">{{ story }}</p>
      <p v-if="!voiceAvailable" :id="`${idPrefix}-no-voice`" class="story-no-voice text-medium-emphasis">{{ readText("story.noVoice") }}</p>
    </div>
  </section>
</template>

<style scoped>
.story-card { display: flex; align-items: center; gap: 24px; width: 100%; max-width: 1400px; padding: 24px 32px; border-radius: 32px; background: rgba(var(--v-theme-primary), 0.08); }
.story-listen { flex: none; width: 96px; height: 96px; }
.story-body { display: flex; flex-direction: column; gap: 8px; }
.story-text { font-size: 2rem; font-weight: 700; line-height: 1.4; }
.story-no-voice { font-size: 1.125rem; font-weight: 700; }
@media (max-width: 600px) {
  .story-card { flex-direction: column; gap: 12px; padding: 16px; border-radius: 24px; }
  .story-listen { width: 72px; height: 72px; }
  .story-text { font-size: 1.375rem; text-align: center; }
  .story-no-voice { text-align: center; }
}
</style>
