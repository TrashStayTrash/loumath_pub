import { storeToRefs } from "pinia";
import { computed, ref } from "vue";
import {
  type ListProblem,
  splitWords,
  validateListName,
  validateWords,
} from "../helpers/dictationListValidation";
import { readText } from "../helpers/readText";
import type { WordList } from "../types/wordLists";
import { useDictationListsStore } from "../stores/dictationListsStore";

export function useDictationListsEditor() {
  const listsStore = useDictationListsStore();
  const { lists, isLoading, hasError } = storeToRefs(listsStore);

  const isDialogOpen = ref(false);
  const editedList = ref<WordList | null>(null);
  const draft = ref({ name: "", words: "" });
  const errorMessages = ref<string[]>([]);
  const deletedList = ref<WordList | null>(null);
  const isDeleteOpen = ref(false);
  const isSavedShown = ref(false);
  const actionError = ref("");

  const draftName = computed({
    get: () => draft.value.name,
    set: (value: string) => { draft.value.name = value; },
  });
  const draftWords = computed({
    get: () => draft.value.words,
    set: (value: string) => { draft.value.words = value; },
  });
  const dialogTitle = computed(() =>
    readText(editedList.value === null ? "dictationLists.dialog.createTitle" : "dictationLists.dialog.editTitle"),
  );

  function describe(problem: ListProblem): string {
    return readText(problem.key, { word: problem.word ?? "" });
  }

  function openDialog(list: WordList | null): void {
    editedList.value = list;
    draft.value = { name: list?.name ?? "", words: list?.words.join("\n") ?? "" };
    errorMessages.value = [];
    isDialogOpen.value = true;
  }

  function closeDialog(): void {
    isDialogOpen.value = false;
  }

  function findProblems(words: string[]): string[] {
    const problems = [
      validateListName(draft.value.name, lists.value, editedList.value?.id),
      validateWords(words),
    ];
    return problems.filter((problem): problem is ListProblem => problem !== null).map(describe);
  }

  async function persist(studyYear: number, words: string[]): Promise<void> {
    const name = draft.value.name.trim();
    const current = editedList.value;
    if (current === null) {
      await listsStore.create(studyYear, name, words);
      return;
    }
    if (name !== current.name) await listsStore.rename(current.id, name);
    if (words.some((word, index) => word !== current.words[index]) || words.length !== current.words.length) {
      await listsStore.saveWords(current.id, words);
    }
  }

  async function saveDialog(studyYear: number): Promise<void> {
    const words = splitWords(draft.value.words);
    errorMessages.value = findProblems(words);
    if (errorMessages.value.length > 0) return;
    try {
      await persist(studyYear, words);
      isDialogOpen.value = false;
      isSavedShown.value = true;
    } catch (error) {
      errorMessages.value = [String(error)];
    }
  }

  async function runAction(action: () => Promise<void>): Promise<void> {
    actionError.value = "";
    try {
      await action();
      isSavedShown.value = true;
    } catch (error) {
      actionError.value = String(error);
    }
  }

  function choosePrimary(listId: number): Promise<void> {
    return runAction(() => listsStore.setPrimary(listId));
  }

  function askDelete(list: WordList): void {
    deletedList.value = list;
    isDeleteOpen.value = true;
  }

  function cancelDelete(): void {
    isDeleteOpen.value = false;
  }

  async function confirmDelete(): Promise<void> {
    const list = deletedList.value;
    isDeleteOpen.value = false;
    if (list !== null) await runAction(() => listsStore.remove(list.id));
  }

  return {
    lists, isLoading, hasError,
    isDialogOpen, isDeleteOpen, isSavedShown, actionError, errorMessages, deletedList,
    draftName, draftWords, dialogTitle,
    load: (studyYear: number) => listsStore.load(studyYear),
    openDialog, closeDialog, saveDialog, choosePrimary, askDelete, cancelDelete, confirmDelete,
  };
}
