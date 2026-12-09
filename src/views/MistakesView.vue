<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import CourageStar from "../components/CourageStar.vue";
import FailureTip from "../components/FailureTip.vue";
import ShakeArea from "../components/ShakeArea.vue";
import { readText } from "../helpers/readText";
import { useFailureReactionStore } from "../stores/failureReactionStore";
import { useMistakesGameStore } from "../stores/mistakesGameStore";
import type { GameAnswerEvent } from "../types/game";

const SHAKE_DURATION_MS = 500;

const props = defineProps<{ subject: string }>();
const router = useRouter();
const store = useMistakesGameStore();
const failureStore = useFailureReactionStore();
const isShaking = ref(false);

function backToSubject(): void {
  router.push({ name: "subject", params: { subject: props.subject } });
}

function handleAnswer(event: GameAnswerEvent): void {
  if (store.submitAnswer(event) !== "retry") store.goToNext();
}

watch(() => failureStore.shakeCount, () => {
  isShaking.value = true;
  window.setTimeout(() => { isShaking.value = false; }, SHAKE_DURATION_MS);
});
watch(() => props.subject, (subject) => store.start(subject), { immediate: true });
onBeforeUnmount(store.leave);
</script>

<template>
  <div id="mistakes-view">
    <v-main>
      <v-container class="mistakes-container pa-4 pa-sm-8">
        <v-btn id="mistakes-back-top" variant="text" prepend-icon="mdi-arrow-left" @click="backToSubject">
          {{ readText("mistakes.back") }}
        </v-btn>
        <h1 class="mistakes-title">{{ readText("mistakes.title") }}</h1>
        <p class="text-h6 text-ink-soft mb-4">{{ readText("mistakes.subtitle") }}</p>
        <div v-if="store.isLoading" id="mistakes-loading" class="text-center">
          <v-progress-circular indeterminate color="primary" size="64" />
        </div>
        <v-alert v-else-if="store.errorMessage !== null" id="mistakes-error" type="error" variant="tonal">{{ store.errorMessage }}</v-alert>
        <v-card v-else-if="store.total === 0" id="mistakes-empty" class="pa-6 text-center" variant="tonal" color="success">
          <p class="text-h6">{{ readText("mistakes.buttonEmpty") }}</p>
        </v-card>
        <v-card v-else-if="store.isFinished" id="mistakes-end" class="pa-6 mt-6 text-center" variant="tonal" color="success">
          <h2 class="text-h5 mb-2">{{ readText("mistakes.endTitle") }}</h2>
          <p class="text-body-1 mb-4">{{ readText("mistakes.endMessage") }}</p>
          <v-btn id="mistakes-back" color="primary" size="x-large" @click="backToSubject">{{ readText("mistakes.back") }}</v-btn>
        </v-card>
        <template v-else-if="store.currentMistake !== null">
          <p id="mistakes-progress" class="font-weight-bold mb-2">{{ readText("mistakes.progress", { current: store.exerciseNumber, total: store.total }) }}</p>
          <v-row>
            <v-col cols="12" md="8">
              <v-card id="mistakes-exercise" class="pa-6 mistakes-zone" variant="tonal" color="primary">
                <ShakeArea :active="isShaking">
                  <component
                    :is="store.currentMistake.game.component"
                    :key="store.exerciseNumber"
                    :exercise="store.currentMistake.exercise"
                    :level="store.currentMistake.level"
                    :aids="store.aids"
                    :correction-mode="store.correctionMode"
                    :is-hint-unlocked="store.isHintUnlocked"
                    @answer="handleAnswer"
                    @mistake="(tip: string) => failureStore.reactToMistake(tip)"
                  />
                </ShakeArea>
              </v-card>
            </v-col>
            <v-col cols="12" md="4">
              <CourageStar :visible="failureStore.isStarVisible" />
              <FailureTip :tip="failureStore.currentTip ?? ''" />
            </v-col>
          </v-row>
        </template>
      </v-container>
    </v-main>
  </div>
</template>

<style scoped>
.mistakes-container { max-width: 1400px; }
.mistakes-title { font-family: "Fredoka Variable", sans-serif; font-size: var(--font-size-subject-title); color: rgb(var(--v-theme-primary)); }
.mistakes-zone { min-height: 240px; display: flex; align-items: center; justify-content: center; }
</style>
