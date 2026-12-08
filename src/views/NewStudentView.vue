<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import YearButtons from "../components/YearButtons.vue";
import { readText } from "../helpers/readText";
import { validateStudentInput } from "../helpers/studentValidation";
import { useStudentStore } from "../stores/studentStore";

const router = useRouter();
const studentStore = useStudentStore();
const firstName = ref("");
const selectedYear = ref<number | null>(null);
const validationMessage = ref("");
const isCreating = ref(false);

async function createStudent(): Promise<void> {
  const invalidKey = validateStudentInput(firstName.value, selectedYear.value);
  if (invalidKey !== null || selectedYear.value === null) {
    validationMessage.value = readText(invalidKey ?? "studentValidation.yearMissing");
    return;
  }
  validationMessage.value = "";
  isCreating.value = true;
  try {
    await studentStore.create({ firstName: firstName.value.trim(), studyYear: selectedYear.value });
    await router.push("/");
  } catch (error) {
    validationMessage.value = typeof error === "string" ? error : readText("newStudent.createError");
  } finally {
    isCreating.value = false;
  }
}
</script>

<template>
  <v-container id="new-student-view" class="new-student-view py-8">
    <div class="text-center mb-8">
      <h1 class="headline text-ink">{{ readText("newStudent.title") }}</h1>
      <p class="text-h6 text-ink-soft">{{ readText("newStudent.subtitle") }}</p>
    </div>
    <v-card class="pa-6 pa-md-8" rounded="xl" elevation="0">
      <div class="section-label text-ink mb-2">{{ readText("newStudent.nameLabel") }}</div>
      <v-text-field
        id="new-student-name"
        v-model="firstName"
        :placeholder="readText('newStudent.namePlaceholder')"
        variant="outlined"
        rounded="xl"
        class="name-field"
        hide-details="auto"
      />
      <div class="section-label text-ink mt-6 mb-2">{{ readText("newStudent.yearLabel") }}</div>
      <YearButtons id-prefix="new-student" :selected-year="selectedYear" @select="selectedYear = $event" />
      <v-alert
        v-if="validationMessage"
        id="new-student-validation"
        class="mt-6"
        type="info"
        variant="tonal"
      >
        {{ validationMessage }}
      </v-alert>
      <div class="d-flex flex-wrap ga-4 mt-8">
        <v-btn id="new-student-back" size="x-large" rounded="xl" variant="tonal" class="action-button" to="/eleves">
          {{ readText("newStudent.back") }}
        </v-btn>
        <v-btn id="new-student-create" size="x-large" rounded="xl" color="primary" class="action-button" :loading="isCreating" @click="createStudent">
          {{ readText("newStudent.create") }}
        </v-btn>
      </div>
    </v-card>
  </v-container>
</template>

<style scoped>
.new-student-view {
  max-width: var(--max-width-form-content);
}
.headline,
.section-label,
.action-button {
  font-family: "Fredoka Variable", sans-serif;
  font-weight: 700;
}
.headline {
  font-size: var(--font-size-screen-headline);
}
.section-label {
  font-size: 1.5rem;
}
.name-field :deep(input) {
  font-size: 1.5rem;
  min-height: 56px;
}
.action-button {
  min-height: 64px;
  min-width: 160px;
  font-size: 1.5rem;
}
</style>
