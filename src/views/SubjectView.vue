<script setup lang="ts">
import { computed, watch } from "vue";
import { useRouter } from "vue-router";
import GameCard from "../components/GameCard.vue";
import SubjectHeader from "../components/SubjectHeader.vue";
import { isSubjectCode, readGameDescription, readSubjectText, readText } from "../helpers/readText";
import { useSubjectGamesStore } from "../stores/subjectGamesStore";

const props = defineProps<{ subject: string }>();
const router = useRouter();
const store = useSubjectGamesStore();
const games = computed(() =>
  (store.subjectGames?.games ?? []).map((game) => ({
    game,
    description: readGameDescription(game.id),
  })),
);
watch(() => props.subject, (subject) => store.load(subject), { immediate: true });
const title = computed(() => (isSubjectCode(props.subject) ? readSubjectText(props.subject, "title") : ""));
</script>

<template>
  <div id="subject-view">
    <SubjectHeader :crown-total="store.subjectGames?.crown_total ?? 0" />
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
        <v-row v-else id="subject-games">
          <v-col v-for="item in games" :key="item.game.id" cols="12" sm="6" md="4" lg="3" xxl="2">
            <GameCard
              :name="item.game.nom"
              :description="item.description"
              :level="item.game.niveau"
              :crowns="item.game.crown_count"
              :finished="item.game.termine"
              :color="subject"
              @click="router.push({ name: 'game', params: { code: item.game.id } })"
            />
          </v-col>
        </v-row>
      </v-container>
    </v-main>
  </div>
</template>

<style scoped>
.subject-label { font-weight: 800; letter-spacing: 0.1em; color: rgb(var(--v-theme-ink-soft)); }
.subject-title { font-family: "Fredoka Variable", sans-serif; font-size: var(--font-size-subject-title); color: rgb(var(--v-theme-primary)); margin-bottom: 24px; }
</style>
