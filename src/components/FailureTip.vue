<script setup lang="ts">
import { onBeforeUnmount, onMounted } from "vue";
import { readText } from "../helpers/readText";
import { isSkipVoiceKeyAllowed } from "../helpers/skipVoiceKey";
import { useFailureReactionStore } from "../stores/failureReactionStore";

defineProps<{ tip: string }>();
const failureStore = useFailureReactionStore();

function handleKeydown(event: KeyboardEvent): void {
  if (!failureStore.isSpeaking || !isSkipVoiceKeyAllowed(event)) return;
  event.preventDefault();
  failureStore.skipVoice();
}

onMounted(() => window.addEventListener("keydown", handleKeydown));
onBeforeUnmount(() => window.removeEventListener("keydown", handleKeydown));
</script>

<template>
  <v-alert id="failure-tip" v-if="tip" color="info" variant="tonal" icon="mdi-lightbulb-on-outline" class="failure-tip">
    <p class="failure-tip-title">{{ readText("failure.tip.title") }}</p>
    <p id="failure-tip-text" class="failure-tip-text">{{ tip }}</p>
    <v-btn
      v-if="failureStore.isSpeaking"
      id="failure-tip-skip-voice"
      class="mt-3"
      size="large"
      color="info"
      variant="flat"
      prepend-icon="mdi-volume-off"
      @click="failureStore.skipVoice"
    >
      {{ readText("failure.tip.skipVoice") }}
    </v-btn>
  </v-alert>
</template>

<style scoped>
.failure-tip { width: 100%; max-width: 720px; margin-inline: auto; }
.failure-tip-title { font-weight: 700; }
.failure-tip-text { font-size: 1.15rem; }
</style>
