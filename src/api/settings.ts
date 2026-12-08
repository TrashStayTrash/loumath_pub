import { invoke } from "@tauri-apps/api/core";
import type { StudentSettings, StudentSettingsInput } from "../types/settings";

export function getStudentSettings(studentId: number): Promise<StudentSettings> {
  return invoke("get_student_settings", { studentId });
}

/** Read-only: nothing is saved. Rejects with the French message of the backend. */
export function getDefaultStudentSettings(studentId: number): Promise<StudentSettings> {
  return invoke("get_default_student_settings", { studentId });
}

/** Rejects with the French message of the backend. */
export function saveStudentSettings(studentId: number, settings: StudentSettingsInput): Promise<StudentSettings> {
  return invoke("save_student_settings", { studentId, settings });
}
