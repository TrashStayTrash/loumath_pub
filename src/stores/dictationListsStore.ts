import { defineStore } from "pinia";
import { ref } from "vue";
import {
  createWordList,
  deleteWordList,
  listWordLists,
  renameWordList,
  saveWordListWords,
  setPrimaryWordList,
} from "../api/wordLists";
import type { WordList } from "../types/wordLists";

/** Custom dictation lists of one study year (shared by all students of that year). */
export const useDictationListsStore = defineStore("dictationLists", () => {
  const lists = ref<WordList[]>([]);
  const loadedYear = ref<number | null>(null);
  const isLoading = ref(false);
  const hasError = ref(false);

  async function load(studyYear: number): Promise<void> {
    isLoading.value = true;
    hasError.value = false;
    try {
      lists.value = await listWordLists(studyYear);
      loadedYear.value = studyYear;
    } catch {
      hasError.value = true;
    } finally {
      isLoading.value = false;
    }
  }

  function replaceList(updated: WordList): void {
    lists.value = lists.value.map((list) => (list.id === updated.id ? updated : list));
  }

  /** Mutations reject with the French message of the backend. */
  async function create(studyYear: number, name: string, words: string[]): Promise<WordList> {
    const created = await createWordList({ studyYear, name, words });
    lists.value = [...lists.value, created];
    return created;
  }

  async function rename(listId: number, name: string): Promise<void> {
    replaceList(await renameWordList(listId, name));
  }

  async function saveWords(listId: number, words: string[]): Promise<void> {
    replaceList(await saveWordListWords(listId, words));
  }

  async function remove(listId: number): Promise<void> {
    await deleteWordList(listId);
    lists.value = lists.value.filter((list) => list.id !== listId);
  }

  async function setPrimary(listId: number): Promise<void> {
    lists.value = await setPrimaryWordList(listId);
  }

  return { lists, loadedYear, isLoading, hasError, load, create, rename, saveWords, remove, setPrimary };
});
