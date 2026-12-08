<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import StudentCard from "../components/StudentCard.vue";
import { readText } from "../helpers/readText";
import type { TextKey } from "../locales/fr";
import { useStudentStore } from "../stores/studentStore";

const router = useRouter();
const studentStore = useStudentStore();

const isEmpty = computed(
  () => !studentStore.isLoading && !studentStore.hasError && studentStore.students.length === 0,
);

onMounted(() => studentStore.load());

function readYearLabel(studyYear: number): string {
  return readText("students.year", { year: readText(`year.short.${studyYear}` as TextKey) });
}

function chooseStudent(studentId: number): void {
  studentStore.selectStudent(studentId);
  router.push("/");
}
</script>

<template>
  <v-container id="students-view" class="students-view py-8">
    <div class="d-flex justify-end">
      <v-btn id="students-settings" icon="mdi-cog-outline" color="primary" variant="tonal" size="large" :aria-label="readText('students.settingsLabel')" @click="router.push('/parametres')" />
    </div>
    <div class="text-center mb-8">
      <div class="logo text-primary">{{ readText("app.name") }}</div>
      <h1 class="headline text-ink mt-6">{{ readText("students.title") }}</h1>
      <p class="text-h6 text-ink-soft">{{ readText("students.subtitle") }}</p>
    </div>
    <div v-if="studentStore.isLoading" id="students-loading" class="text-center">
      <v-progress-circular indeterminate color="primary" size="64" />
    </div>
    <v-alert v-if="studentStore.hasError && !studentStore.isLoading" id="students-error" type="error" variant="tonal" class="mb-4">
      {{ readText("students.loadError") }}
      <template #append>
        <v-btn id="students-retry" color="primary" @click="studentStore.load()">{{ readText("students.retry") }}</v-btn>
      </template>
    </v-alert>
    <div v-if="isEmpty" id="students-empty" class="text-center text-h5 text-ink mb-4">
      {{ readText("students.emptyMessage") }}
    </div>
    <v-row v-if="!studentStore.isLoading && !studentStore.hasError" id="students-list">
      <v-col v-for="student in studentStore.students" :key="student.id" cols="12" md="6" xl="4" xxl="3">
        <StudentCard :id="String(student.id)" :first-name="student.prenom" :year-label="readYearLabel(student.annee_etude)" @select="chooseStudent(student.id)" />
      </v-col>
      <v-col cols="12" md="6" xl="4" xxl="3">
        <v-card id="students-new" class="new-card pa-6 d-flex align-center justify-center flex-wrap text-center ga-4" rounded="xl" elevation="0" role="button" tabindex="0" @click="router.push('/eleves/nouveau')" @keydown.enter="router.push('/eleves/nouveau')">
          <v-icon icon="mdi-plus" color="primary" size="64" />
          <span class="new-text text-primary">{{ readText("students.newStudent") }}</span>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<style scoped>
.logo,
.headline,
.new-text {
  font-family: "Fredoka Variable", sans-serif;
  font-weight: 700;
}
.logo,
.headline {
  font-size: var(--font-size-screen-headline);
}
.new-text {
  font-size: var(--font-size-card-label);
}
.new-card {
  border: 4px dashed rgba(var(--v-theme-primary), 0.4);
  cursor: pointer;
  min-height: 160px;
  height: 100%;
  width: 100%;
}
</style>
