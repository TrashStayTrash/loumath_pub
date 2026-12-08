import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { createStudent, deleteStudent, listStudents, updateStudent } from "../api/students";
import type { Student, StudentInput } from "../types/students";

export const useStudentStore = defineStore("student", () => {
  const students = ref<Student[]>([]);
  const isLoading = ref(false);
  const hasError = ref(false);
  const activeStudentId = ref<number | null>(null);

  const activeStudent = computed(
    () => students.value.find((student) => student.id === activeStudentId.value) ?? null,
  );

  async function load(): Promise<void> {
    isLoading.value = true;
    hasError.value = false;
    try {
      students.value = await listStudents();
    } catch {
      hasError.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  function selectStudent(studentId: number): void {
    activeStudentId.value = studentId;
  }

  /** Rejects with the French message of the backend. */
  async function create(input: StudentInput): Promise<Student> {
    const student = await createStudent(input);
    students.value = [...students.value, student];
    activeStudentId.value = student.id;
    return student;
  }

  /** Rejects with the French message of the backend. */
  async function update(studentId: number, input: StudentInput): Promise<void> {
    const updated = await updateStudent(studentId, input);
    students.value = students.value.map((student) => (student.id === studentId ? updated : student));
  }

  /** Rejects with the French message of the backend. */
  async function remove(studentId: number): Promise<void> {
    await deleteStudent(studentId);
    students.value = students.value.filter((student) => student.id !== studentId);
    if (activeStudentId.value === studentId) activeStudentId.value = null;
  }

  return { students, isLoading, hasError, activeStudentId, activeStudent, load, selectStudent, create, update, remove };
});
