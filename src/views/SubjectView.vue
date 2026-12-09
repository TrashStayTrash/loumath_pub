<script setup lang="ts">
import { computed, watch } from "vue";
import { useRouter } from "vue-router";
import GameCard from "../components/GameCard.vue";
import SubjectHeader from "../components/SubjectHeader.vue";
import { isSubjectCode, readGameDescription, readSubjectText, readText } from "../helpers/readText";
import { useDictationListsStore } from "../stores/dictationListsStore";
import { useStudentStore } from "../stores/studentStore";
import { useMistakesGameStore } from "../stores/mistakesGameStore";
import { useSubjectGamesStore } from "../stores/subjectGamesStore";

const props = defineProps<{ subject: string }>();
const router = useRouter();
const store = useSubjectGamesStore();
const mistakesStore = useMistakesGameStore();
const listsStore = useDictationListsStore();
const studentStore = useStudentStore();
const WEEKLY_DICTATION_CODE = "mots.dictee_semaine";
const studyYear = computed(() => studentStore.activeStudent?.annee_etude ?? null);
const needsPrimaryList = computed(
  () => props.subject === "mots" && listsStore.loadedYear === studyYear.value && !listsStore.lists.some((list) => list.isPrimary),
);
function isLockedGame(code: string): boolean {
  return code === WEEKLY_DICTATION_CODE && needsPrimaryList.value;
}
function openGame(game: { id: string; termine: boolean }): void {
  if (game.termine || isLockedGame(game.id)) return;
  router.push({ name: "game", params: { code: game.id } });
}
watch([() => props.subject, studyYear], ([subject, year]) => {
  if (subject === "mots" && year !== null) listsStore.load(year);
}, { immediate: true });
const hasFailedExercises = computed(() => (mistakesStore.failedCountBySubject[props.subject] ?? 0) > 0);
const games = computed(() =>
  (store.subjectGames?.games ?? []).map((game) => ({
    game,
    description: readGameDescription(game.id),
  })),
);
async function replayGame(code: string): Promise<void> {
  if (await store.replay(code)) router.push({ name: "game", params: { code } });
}
watch(() => props.subject, (subject) => {
  store.load(subject);
  mistakesStore.loadFailedCount(subject);
}, { immediate: true });
const title = computed(() => (isSubjectCode(props.subject) ? readSubjectText(props.subject, "title") : ""));
</script>

<template>
  <div id="subject-view">
    <SubjectHeader :crown-total="store.subjectGames?.crown_total ?? 0" :star-total="store.subjectGames?.star_total ?? 0" :active-subject="isSubjectCode(subject) ? subject : null" />
    <v-main>
      <v-container fluid class="pa-4 pa-sm-8">
        <p class="subject-label">{{ title.toUpperCase() }}</p>
        <h1 class="subject-title">{{ readText("subjectView.title") }}</h1>
        <div v-if="store.isLoading" id="subject-loading" class="text-center">
          <v-progress-circular indeterminate color="primary" size="64" />
        </div>
        <v-alert v-else-if="store.hasError" id="subject-error" type="error" variant="tonal">
          {{ readText("subjectView.loadError") }}
          <template #append>
            <v-btn id="subject-retry" color="primary" @click="store.load(subject)">{{ readText("subjectView.retry") }}</v-btn>
          </template>
        </v-alert>
        <div v-else-if="games.length === 0" id="subject-empty" class="text-center text-h6 text-ink-soft">
          {{ readText("subjectView.empty") }}
        </div>
        <v-alert v-if="store.replayError !== null" id="subject-replay-error" type="error" variant="tonal" class="mb-4">
          {{ readText("subjectView.replayError") }} {{ store.replayError }}
        </v-alert>
        <v-row v-if="!store.isLoading && !store.hasError && games.length > 0" id="subject-games">
          <v-col v-for="item in games" :key="item.game.id" cols="12" sm="6" md="4" lg="3" xxl="2">
            <GameCard
              :name="item.game.nom"
              :description="item.description"
              :level="item.game.niveau"
              :crowns="item.game.crown_count"
              :stars="item.game.star_count"
              :finished="item.game.termine"
              :color="subject"
              :replay-busy="store.isReplaying"
              @click="openGame(item.game)"
              @replay="replayGame(item.game.id)"
            >
              <template v-if="isLockedGame(item.game.id)" #notice>
                <p class="no-primary-notice">{{ readText("dictationLists.noPrimaryNotice") }}</p>
                <v-btn id="subject-open-settings" color="primary" rounded="pill" size="large" class="mb-4" @click.stop="router.push({ name: 'settings' })">{{ readText("dictationLists.noPrimaryButton") }}</v-btn>
              </template>
            </GameCard>
          </v-col>
        </v-row>
        <div v-if="mistakesStore.failedCountError === null" id="subject-mistakes" class="mt-8 text-center">
          <v-btn
            v-if="hasFailedExercises"
            id="subject-mistakes-button"
            color="secondary"
            size="x-large"
            prepend-icon="mdi-star"
            @click="router.push({ name: 'mistakes', params: { subject } })"
          >
            {{ readText("mistakes.button") }}
          </v-btn>
          <v-chip v-else id="subject-mistakes-empty" size="large" variant="tonal" color="success">
            {{ readText("mistakes.buttonEmpty") }}
          </v-chip>
        </div>
      </v-container>
    </v-main>
  </div>
</template>

<style scoped>
.subject-label { font-weight: 800; letter-spacing: 0.1em; color: rgb(var(--v-theme-ink-soft)); }
.subject-title { font-family: "Fredoka Variable", sans-serif; font-size: var(--font-size-subject-title); color: rgb(var(--v-theme-primary)); margin-bottom: 24px; }
.no-primary-notice { color: rgb(var(--v-theme-ink)); margin-bottom: 12px; }
</style>
