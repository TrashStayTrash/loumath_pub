<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import StudentChip from "../components/StudentChip.vue";
import SubjectCard from "../components/SubjectCard.vue";
import TotalsPanel from "../components/TotalsPanel.vue";
import { isSubjectCode, readSubjectText, readText } from "../helpers/readText";
import { useStudentStore } from "../stores/studentStore";
import { useSubjectSummaryStore } from "../stores/subjectSummaryStore";

const router = useRouter();
const store = useSubjectSummaryStore();
const studentStore = useStudentStore();

const subjects = computed(() =>
  store.summaries.flatMap((summary) =>
    isSubjectCode(summary.matiere)
      ? [{
          summary,
          title: readSubjectText(summary.matiere, "title"),
          description: readSubjectText(summary.matiere, "description"),
          badge: readSubjectText(summary.matiere, "badge"),
        }]
      : [],
  ),
);

onMounted(() => store.load());
</script>

<template>
  <v-container id="home-view" class="home-view py-8">
    <div class="d-flex justify-space-between align-center">
      <StudentChip :first-name="studentStore.activeStudent?.prenom ?? ''" @change="router.push('/eleves')" />
      <v-btn id="home-settings" icon="mdi-cog-outline" color="primary" variant="tonal" size="large" :aria-label="readText('home.settingsLabel')" @click="router.push('/parametres')" />
    </div>
    <div class="home-top mb-8">
      <div class="home-title text-center">
        <div class="logo text-primary">{{ readText("app.name") }}</div>
        <h1 class="headline text-ink mt-6">{{ readText("home.title") }}</h1>
        <p class="text-h6 text-ink-soft">{{ readText("home.subtitle") }}</p>
      </div>
      <TotalsPanel v-if="!store.isLoading && !store.hasError" class="home-totals" :crown-total="store.crownTotal" :star-total="store.starTotal" />
    </div>
    <div v-if="store.isLoading" id="home-loading" class="text-center">
      <v-progress-circular indeterminate color="primary" size="64" />
    </div>
    <v-alert v-else-if="store.hasError" id="home-error" type="error" variant="tonal" class="mb-4">
      {{ readText("home.loadError") }}
      <template #append>
        <v-btn id="home-retry" color="primary" @click="store.load()">{{ readText("home.retry") }}</v-btn>
      </template>
    </v-alert>
    <div v-else-if="subjects.length === 0" id="home-empty" class="text-center text-h6 text-ink-soft">
      {{ readText("home.empty") }}
    </div>
    <v-row v-else>
      <v-col v-for="subject in subjects" :key="subject.summary.matiere" cols="12" md="6" xxl="3">
        <SubjectCard
          :id="subject.summary.matiere"
          :title="subject.title"
          :description="subject.description"
          :color="subject.summary.matiere"
          :badge="subject.badge"
          @click="router.push(`/matiere/${subject.summary.matiere}`)"
        >
          <template #summary>
            <span :class="`text-${subject.summary.matiere}`">{{ readText("home.gameCount", { count: subject.summary.game_count }) }}</span>
            <span class="text-crown-ink"><v-icon color="crown" icon="mdi-crown-outline" /> {{ subject.summary.crown_total }}</span>
            <span class="text-crown-ink"><v-icon color="warning" icon="mdi-star-outline" /> {{ subject.summary.star_total }}</span>
          </template>
        </SubjectCard>
      </v-col>
    </v-row>
    <div id="home-footer" class="text-center mt-6 text-ink-soft">
      {{ readText("app.name") }} · <router-link id="home-credits-link" class="text-primary font-weight-bold" to="/credits">{{ readText("app.credits") }}</router-link>
    </div>
  </v-container>
</template>

<style scoped>
.logo,
.headline {
  font-family: "Fredoka Variable", sans-serif;
  font-weight: 700;
}
.logo,
.headline {
  font-size: var(--font-size-screen-headline);
}
.home-top { display: grid; grid-template-columns: 1fr; gap: 16px; align-items: center; }
.home-totals { order: 1; }
@media (min-width: 900px) {
  /* The title stays centred on the page: an empty column of the same width sits on the left. */
  .home-top { grid-template-columns: 1fr auto 1fr; }
  .home-title { grid-column: 2; }
  .home-totals { grid-column: 3; order: 0; justify-self: end; }
}
</style>
