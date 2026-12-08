import { invoke } from "@tauri-apps/api/core";
import type { Student, StudentInput } from "../types/students";

export function listStudents(): Promise<Student[]> {
  return invoke("list_students");
}

export function createStudent(input: StudentInput): Promise<Student> {
  return invoke("create_student", { firstName: input.firstName, studyYear: input.studyYear });
}

export function updateStudent(studentId: number, input: StudentInput): Promise<Student> {
  return invoke("update_student", { studentId, firstName: input.firstName, studyYear: input.studyYear });
}

/** Erases the student and all their progress, crowns, answers and settings. */
export function deleteStudent(studentId: number): Promise<void> {
  return invoke("delete_student", { studentId });
}
