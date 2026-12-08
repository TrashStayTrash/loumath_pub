<script setup lang="ts">
import { readText } from "../helpers/readText";

defineProps<{ message: string; tone: "info" | "error"; showRetry: boolean }>();
const emit = defineEmits<{ back: []; retry: [] }>();
</script>

<template>
  <v-main>
    <v-container class="message-page">
      <v-alert id="game-message" :type="tone" variant="tonal" class="message-box">
        <p class="message-text">{{ message }}</p>
      </v-alert>
      <div class="message-actions">
        <v-btn v-if="showRetry" id="game-message-retry" color="primary" size="x-large" rounded="pill" @click="emit('retry')">{{ readText("gameView.retry") }}</v-btn>
        <v-btn id="game-message-back" variant="tonal" size="x-large" rounded="pill" @click="emit('back')">{{ readText("gameView.backToSubject") }}</v-btn>
      </div>
    </v-container>
  </v-main>
</template>

<style scoped>
.message-page { display: flex; flex-direction: column; align-items: center; gap: 24px; padding-top: 48px; }
.message-box { max-width: 640px; width: 100%; }
.message-text { font-size: 1.3rem; }
.message-actions { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; }
</style>
