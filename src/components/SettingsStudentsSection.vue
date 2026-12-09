<script setup lang="ts">
import { computed, ref } from "vue";
import { isParentUnlocked } from "../helpers/parentUnlock";
import { createParentCheckQuestion, isParentCheckAnswerCorrect } from "../helpers/parentCheck";
import { readText, readYearLabel } from "../helpers/readText";
import { validateStudentInput } from "../helpers/studentValidation";
import type { Student, StudentInput } from "../types/students";
import DeleteStudentDialog from "./DeleteStudentDialog.vue";
import EditStudentDialog from "./EditStudentDialog.vue";
import ParentCheckDialog from "./ParentCheckDialog.vue";
import StudentSettingsList from "./StudentSettingsList.vue";

type PendingAction = "edit" | "delete";

const props = defineProps<{
  students: Student[];
  updateStudent: (studentId: number, input: StudentInput) => Promise<void>;
  removeStudent: (studentId: number) => Promise<void>;
}>();

const studentRows = computed(() =>
  props.students.map((student) => ({ id: student.id, firstName: student.prenom, yearLabel: readYearLabel(student.annee_etude) })),
);

// Unlocked until the view is left: the view is unmounted on leave, which resets it.
const isParentCheckOpen = ref(false);
const parentQuestion = ref(createParentCheckQuestion());
const parentCheckAnswer = ref("");
const parentCheckError = ref("");
const pendingAction = ref<PendingAction | null>(null);
const targetStudentId = ref<number | null>(null);

const isEditOpen = ref(false);
const editFirstName = ref("");
const editYear = ref<number | null>(null);
const editError = ref("");
const isDeleteOpen = ref(false);
const deleteError = ref("");

const targetFirstName = computed(() => props.students.find((student) => student.id === targetStudentId.value)?.prenom ?? "");

function readFailureMessage(failure: unknown): string {
  return typeof failure === "string" ? failure : readText("studentSettings.actionError");
}

function openAction(action: PendingAction): void {
  const target = props.students.find((student) => student.id === targetStudentId.value);
  if (!target) return;
  if (action === "edit") {
    editFirstName.value = target.prenom;
    editYear.value = target.annee_etude;
    editError.value = "";
    isEditOpen.value = true;
  } else {
    deleteError.value = "";
    isDeleteOpen.value = true;
  }
}

function requestAction(action: PendingAction, studentId: number): void {
  targetStudentId.value = studentId;
  if (isParentUnlocked.value) {
    openAction(action);
    return;
  }
  pendingAction.value = action;
  parentQuestion.value = createParentCheckQuestion();
  parentCheckAnswer.value = "";
  parentCheckError.value = "";
  isParentCheckOpen.value = true;
}

function confirmParentCheck(): void {
  if (!isParentCheckAnswerCorrect(parentQuestion.value, parentCheckAnswer.value)) {
    parentCheckError.value = readText("parentCheck.wrongAnswer");
    parentQuestion.value = createParentCheckQuestion();
    parentCheckAnswer.value = "";
    return;
  }
  isParentUnlocked.value = true;
  isParentCheckOpen.value = false;
  if (pendingAction.value) openAction(pendingAction.value);
  pendingAction.value = null;
}

function cancelParentCheck(): void {
  isParentCheckOpen.value = false;
  pendingAction.value = null;
}

async function saveEdit(): Promise<void> {
  const messageKey = validateStudentInput(editFirstName.value, editYear.value);
  if (messageKey || targetStudentId.value === null || editYear.value === null) {
    editError.value = messageKey ? readText(messageKey) : readText("studentSettings.actionError");
    return;
  }
  try {
    await props.updateStudent(targetStudentId.value, { firstName: editFirstName.value.trim(), studyYear: editYear.value });
    isEditOpen.value = false;
  } catch (failure) {
    editError.value = readFailureMessage(failure);
  }
}

async function confirmDelete(): Promise<void> {
  if (targetStudentId.value === null) return;
  try {
    await props.removeStudent(targetStudentId.value);
    isDeleteOpen.value = false;
  } catch (failure) {
    deleteError.value = readFailureMessage(failure);
  }
}
</script>

<template>
  <section id="settings-students">
    <h2 class="settings-section-title">{{ readText("studentSettings.title") }}</h2>
    <StudentSettingsList :students="studentRows" @edit="requestAction('edit', $event)" @delete="requestAction('delete', $event)" />
    <ParentCheckDialog
      v-model:open="isParentCheckOpen"
      v-model:answer="parentCheckAnswer"
      :first-factor="parentQuestion.firstFactor"
      :second-factor="parentQuestion.secondFactor"
      :error-message="parentCheckError"
      @confirm="confirmParentCheck"
      @cancel="cancelParentCheck"
    />
    <EditStudentDialog v-model:open="isEditOpen" v-model:first-name="editFirstName" v-model:year="editYear" :error-message="editError" @save="saveEdit" @cancel="isEditOpen = false" />
    <DeleteStudentDialog v-model:open="isDeleteOpen" :first-name="targetFirstName" :error-message="deleteError" @keep="isDeleteOpen = false" @confirm="confirmDelete" />
  </section>
</template>

<style scoped>
.settings-section-title { font-family: "Fredoka Variable", sans-serif; font-size: 1.75rem; color: rgb(var(--v-theme-primary)); margin-bottom: 16px; }
#settings-students { margin-bottom: 32px; }
</style>
