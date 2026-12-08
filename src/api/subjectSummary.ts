import { invoke } from "@tauri-apps/api/core";
import type { SubjectSummary } from "../types/subjectSummary";

/** Resolves one summary per subject for the given student. */
export function getSubjectSummaries(studentId: number): Promise<SubjectSummary[]> {
  return invoke("get_subject_summaries", { studentId });
}
