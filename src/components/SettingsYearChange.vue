<script setup lang="ts">
import { ref } from "vue";
import { isParentUnlocked } from "../helpers/parentUnlock";
import { createParentCheckQuestion, isParentCheckAnswerCorrect } from "../helpers/parentCheck";
import { readText } from "../helpers/readText";
import ParentCheckDialog from "./ParentCheckDialog.vue";
import YearButtons from "./YearButtons.vue";

const props = defineProps<{ currentYear: number; saveYear: (year: number) => Promise<void> }>();

const isCheckOpen = ref(false);
const question = ref(createParentCheckQuestion());
const answer = ref("");
const checkError = ref("");
const isYearOpen = ref(false);
const chosenYear = ref<number | null>(null);
const yearError = ref("");

function openYearChoice(): void {
  chosenYear.value = props.currentYear;
  yearError.value = "";
  isYearOpen.value = true;
}

function requestChange(): void {
  if (isParentUnlocked.value) {
    openYearChoice();
    return;
  }
  question.value = createParentCheckQuestion();
  answer.value = "";
  checkError.value = "";
  isCheckOpen.value = true;
}

function confirmCheck(): void {
  if (!isParentCheckAnswerCorrect(question.value, answer.value)) {
    checkError.value = readText("parentCheck.wrongAnswer");
    question.value = createParentCheckQuestion();
    answer.value = "";
    return;
  }
  isParentUnlocked.value = true;
  isCheckOpen.value = false;
  openYearChoice();
}

async function save(): Promise<void> {
  if (chosenYear.value === null) return;
  try {
    await props.saveYear(chosenYear.value);
    isYearOpen.value = false;
  } catch (failure) {
    yearError.value = typeof failure === "string" ? failure : readText("studentSettings.actionError");
  }
}
</script>

<template>
  <v-btn id="settings-year-change" color="primary" variant="tonal" size="large" prepend-icon="mdi-pencil" @click="requestChange">
    {{ readText("settingsPage.changeYear") }}
  </v-btn>
  <ParentCheckDialog
    v-model:open="isCheckOpen"
    v-model:answer="answer"
    :first-factor="question.firstFactor"
    :second-factor="question.secondFactor"
    :error-message="checkError"
    @confirm="confirmCheck"
    @cancel="isCheckOpen = false"
  />
  <v-dialog v-model="isYearOpen" max-width="560" persistent>
    <v-card id="settings-year-dialog" class="pa-6" rounded="xl">
      <h3 class="year-title">{{ readText("settingsPage.changeYearTitle") }}</h3>
      <YearButtons class="mb-6" id-prefix="settings-year-choice" :selected-year="chosenYear" @select="chosenYear = $event" />
      <v-alert v-if="yearError" id="settings-year-error" class="mb-4" type="info" variant="tonal">{{ yearError }}</v-alert>
      <div class="year-actions">
        <v-btn id="settings-year-save" size="x-large" color="primary" :disabled="chosenYear === null" @click="save">{{ readText("editStudent.save") }}</v-btn>
        <v-btn id="settings-year-cancel" size="x-large" variant="tonal" color="primary" @click="isYearOpen = false">{{ readText("editStudent.cancel") }}</v-btn>
      </div>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.year-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.5rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
.year-actions { display: flex; gap: 16px; flex-wrap: wrap; }
</style>
