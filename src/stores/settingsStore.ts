import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { getDefaultStudentSettings, getStudentSettings, saveStudentSettings } from "../api/settings";
import { validateSettings } from "../helpers/settingsValidation";
import type { StudentSettings, StudentSettingsInput } from "../types/settings";

function cloneSettings(settings: StudentSettings): StudentSettings {
  return JSON.parse(JSON.stringify(settings)) as StudentSettings;
}

function toInput(settings: StudentSettings): StudentSettingsInput {
  const { student_id: _studentId, games, ...rest } = settings;
  return { ...rest, games: games.map((game) => ({ code: game.code, enabled: game.enabled })) };
}

export const useSettingsStore = defineStore("settings", () => {
  const studentId = ref<number | null>(null);
  const savedSettings = ref<StudentSettings | null>(null);
  const formSettings = ref<StudentSettings | null>(null);
  const isLoading = ref(false);
  const hasError = ref(false);
  const isSaving = ref(false);

  const isDirty = computed(
    () => JSON.stringify(savedSettings.value) !== JSON.stringify(formSettings.value),
  );
  const problems = computed(() => (formSettings.value ? validateSettings(toInput(formSettings.value)) : []));
  const canSave = computed(() => isDirty.value && problems.value.length === 0 && !isSaving.value);

  function applyLoaded(settings: StudentSettings): void {
    savedSettings.value = settings;
    formSettings.value = cloneSettings(settings);
  }

  async function load(selectedStudentId: number): Promise<void> {
    studentId.value = selectedStudentId;
    isLoading.value = true;
    hasError.value = false;
    try {
      applyLoaded(await getStudentSettings(selectedStudentId));
    } catch {
      hasError.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  /** Rejects with the French message of the backend. */
  async function save(): Promise<void> {
    if (studentId.value === null || formSettings.value === null || !canSave.value) return;
    isSaving.value = true;
    try {
      applyLoaded(await saveStudentSettings(studentId.value, toInput(formSettings.value)));
    } finally {
      isSaving.value = false;
    }
  }

  /** Fills the form with the backend defaults without saving. Rejects with the French message of the backend. */
  async function fillFormWithDefaults(): Promise<void> {
    if (studentId.value === null || formSettings.value === null) return;
    formSettings.value = await getDefaultStudentSettings(studentId.value);
  }

  return { formSettings, isLoading, hasError, isSaving, isDirty, problems, canSave, load, save, fillFormWithDefaults };
});
