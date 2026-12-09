import { invoke } from "@tauri-apps/api/core";
import type { FailedExercise } from "../types/mistakes";

/** Latest failed exercises of a subject (at most 10, not redone successfully since). Rejects with the French message of the backend. */
export function listFailedExercises(studentId: number, subjectCode: string): Promise<FailedExercise[]> {
  return invoke("list_failed_exercises", { studentId, subjectCode });
}
