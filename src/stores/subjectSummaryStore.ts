import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { getSubjectSummaries } from "../api/subjectSummary";
import type { SubjectSummary } from "../types/subjectSummary";
import { useStudentStore } from "./studentStore";

export const useSubjectSummaryStore = defineStore("subjectSummary", () => {
  const studentStore = useStudentStore();
  const summaries = ref<SubjectSummary[]>([]);
  const starTotal = computed(() => summaries.value.reduce((sum, summary) => sum + summary.star_total, 0));
  const crownTotal = computed(() => summaries.value.reduce((sum, summary) => sum + summary.crown_total, 0));
  const isLoading = ref(false);
  const hasError = ref(false);

  /** Loads the summaries of the active student. */
  async function load(): Promise<void> {
    const studentId = studentStore.activeStudentId;
    if (studentId === null) {
      summaries.value = [];
      hasError.value = true;
      return;
    }
    isLoading.value = true;
    hasError.value = false;
    try {
      summaries.value = await getSubjectSummaries(studentId);
    } catch {
      hasError.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  return { summaries, crownTotal, starTotal, isLoading, hasError, load };
});
