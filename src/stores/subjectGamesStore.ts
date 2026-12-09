import { defineStore } from "pinia";
import { ref } from "vue";
import { restartGameSeries } from "../api/gameSeries";
import { describeError } from "../helpers/describeError";
import { getSubjectGames } from "../api/subjectGames";
import type { SubjectGames } from "../types/subjectGames";
import { useStudentStore } from "./studentStore";

export const useSubjectGamesStore = defineStore("subjectGames", () => {
  const studentStore = useStudentStore();
  const subjectGames = ref<SubjectGames | null>(null);
  const isLoading = ref(false);
  const hasError = ref(false);
  const isReplaying = ref(false);
  const replayError = ref<string | null>(null);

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

  /** Restarts a finished game from level 1 (crowns kept). Returns false and sets replayError (French text) when refused. */
  async function replay(gameCode: string): Promise<boolean> {
    const studentId = studentStore.activeStudentId;
    if (studentId === null) return false;
    isReplaying.value = true;
    replayError.value = null;
    try {
      await restartGameSeries(studentId, gameCode);
      return true;
    } catch (error) {
      replayError.value = describeError(error);
      return false;
    } finally {
      isReplaying.value = false;
    }
  }

  /** A courage star was just earned in this subject: the header shows it at once. */
  function addStar(): void {
    if (subjectGames.value !== null) subjectGames.value = { ...subjectGames.value, star_total: subjectGames.value.star_total + 1 };
  }

  return { subjectGames, addStar, isLoading, hasError, isReplaying, replayError, load, replay };
});
