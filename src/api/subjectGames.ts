import { invoke } from "@tauri-apps/api/core";
import type { SubjectGames } from "../types/subjectGames";

/** Resolves the games of one subject for the given student. */
export function getSubjectGames(subject: string, studentId: number): Promise<SubjectGames> {
  return invoke("get_subject_games", { subject, studentId });
}
