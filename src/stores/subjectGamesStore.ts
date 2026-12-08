import { defineStore } from "pinia";
import { ref } from "vue";
import { getSubjectGames } from "../api/subjectGames";
import type { SubjectGames } from "../types/subjectGames";
import { useStudentStore } from "./studentStore";

export const useSubjectGamesStore = defineStore("subjectGames", () => {
  const studentStore = useStudentStore();
  const subjectGames = ref<SubjectGames | null>(null);
  const isLoading = ref(false);
  const hasError = ref(false);

  /** Loads the games of one subject for the active student. */
  async function load(subject: string): Promise<void> {
    const studentId = studentStore.activeStudentId;
    if (studentId === null) {
      subjectGames.value = null;
      hasError.value = true;
      return;
    }
    isLoading.value = true;
    hasError.value = false;
    try {
      subjectGames.value = await getSubjectGames(subject, studentId);
    } catch {
      subjectGames.value = null;
      hasError.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  return { subjectGames, isLoading, hasError, load };
});
