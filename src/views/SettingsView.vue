<script setup lang="ts">
import { storeToRefs } from "pinia";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import DictationListsSection from "../components/DictationListsSection.vue";
import SettingsForm from "../components/SettingsForm.vue";
import SettingsHeader from "../components/SettingsHeader.vue";
import SettingsStudentRow from "../components/SettingsStudentRow.vue";
import SettingsStudentsSection from "../components/SettingsStudentsSection.vue";
import SettingsTitleBlock from "../components/SettingsTitleBlock.vue";
import SettingsUpdatesSection from "../components/SettingsUpdatesSection.vue";
import { isParentUnlocked } from "../helpers/parentUnlock";
import { readText, readYearLabel } from "../helpers/readText";
import { useSettingsStore } from "../stores/settingsStore";
import { useStudentStore } from "../stores/studentStore";
import { useUpdateStore } from "../stores/updateStore";

const updateStore = useUpdateStore();
const { state, hasConsent, isChecking, availableVersion, percent } = storeToRefs(updateStore);
const studentStore = useStudentStore();
const settingsStore = useSettingsStore();
const { formSettings, isLoading, hasError, isSaving, canSave, problems } = storeToRefs(settingsStore);

const selectedId = ref<number | null>(null);
const saveError = ref("");
const isSavedShown = ref(false);

const selectedStudent = computed(() => studentStore.students.find((student) => student.id === selectedId.value) ?? null);
const studentOptions = computed(() => studentStore.students.map((student) => ({ title: student.prenom, value: student.id })));
const loadKey = computed(() => `${selectedId.value}:${selectedStudent.value?.annee_etude}`);

watch(() => studentStore.students, (students) => {
  if (students.some((student) => student.id === selectedId.value)) return;
  const preferred = students.find((student) => student.id === studentStore.activeStudentId) ?? students[0];
  selectedId.value = preferred?.id ?? null;
});
watch(loadKey, () => loadSelected());

function loadSelected(): void {
  saveError.value = "";
  if (selectedId.value !== null) settingsStore.load(selectedId.value);
}

async function saveSettings(): Promise<void> {
  saveError.value = "";
  try {
    await settingsStore.save();
    isSavedShown.value = true;
  } catch (error) {
    saveError.value = String(error);
  }
}

/** Changes the study year of the selected student (the first name stays). The settings reload for the new year. */
async function saveYear(year: number): Promise<void> {
  const student = selectedStudent.value;
  if (student === null) return;
  await studentStore.update(student.id, { firstName: student.prenom, studyYear: year });
}

async function applyDefaults(): Promise<void> {
  saveError.value = "";
  try {
    await settingsStore.fillFormWithDefaults();
  } catch (error) {
    saveError.value = String(error);
  }
}

onMounted(() => studentStore.load());
onBeforeUnmount(() => {
  updateStore.resetOnLeave();
  isParentUnlocked.value = false;
});
</script>

<template>
  <div id="settings-view">
    <SettingsHeader />
    <v-main>
      <v-container fluid class="pa-4 pa-sm-8">
        <SettingsTitleBlock :can-save="canSave" :is-saving="isSaving" :has-student="selectedStudent !== null" @defaults="applyDefaults" @save="saveSettings" />
        <v-progress-linear v-if="studentStore.isLoading" indeterminate color="primary" class="my-6" />
        <v-alert v-else-if="studentStore.hasError" id="settings-students-error" type="error" variant="tonal" class="my-6">
          {{ readText("settingsWiring.studentsError") }}
          <template #append><v-btn variant="text" @click="studentStore.load()">{{ readText("students.retry") }}</v-btn></template>
        </v-alert>
        <v-alert v-else-if="selectedStudent === null" id="settings-no-student" type="info" variant="tonal" class="my-6">{{ readText("settingsWiring.noStudent") }}</v-alert>
        <template v-else>
          <div class="my-6"><SettingsStudentRow v-model:selected-id="selectedId" :student-options="studentOptions" :year-label="readYearLabel(selectedStudent.annee_etude)" :current-year="selectedStudent.annee_etude" :save-year="saveYear" /></div>
          <v-progress-linear v-if="isLoading" indeterminate color="primary" class="my-6" />
          <v-alert v-else-if="hasError || formSettings === null" id="settings-error" type="error" variant="tonal" class="mb-6">
            {{ readText("settingsWiring.settingsError") }}
            <template #append><v-btn variant="text" @click="loadSelected()">{{ readText("students.retry") }}</v-btn></template>
          </v-alert>
          <template v-else>
            <v-alert v-if="problems.length > 0" id="settings-problems" type="warning" variant="tonal" class="mb-6">
              <p v-for="problem in problems" :key="problem">{{ readText(problem) }}</p>
            </v-alert>
            <v-alert v-if="saveError" id="settings-save-error" type="error" variant="tonal" class="mb-6">{{ saveError }}</v-alert>
            <SettingsForm v-model="formSettings" />
          </template>
        </template>
        <DictationListsSection v-if="selectedStudent !== null" :year-label="readYearLabel(selectedStudent.annee_etude)" :study-year="selectedStudent.annee_etude" />
        <SettingsStudentsSection :students="studentStore.students" :update-student="studentStore.update" :remove-student="studentStore.remove" />
        <SettingsUpdatesSection
          v-model:has-consent="hasConsent"
          :state="state"
          :version="availableVersion"
          :percent="percent"
          :is-checking="isChecking"
          @check="updateStore.check()"
          @install="updateStore.install()"
          @later="updateStore.postpone()"
          @cancel="updateStore.cancel()"
          @retry="updateStore.retry()"
        />
        <v-snackbar v-model="isSavedShown" color="success" timeout="3000">{{ readText("settingsWiring.saved") }}</v-snackbar>
      </v-container>
    </v-main>
  </div>
</template>
