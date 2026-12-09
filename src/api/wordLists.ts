import { invoke } from "@tauri-apps/api/core";
import type { WordList, WordListInput } from "../types/wordLists";

export function listWordLists(studyYear: number): Promise<WordList[]> {
  return invoke("list_word_lists", { studyYear });
}

/** The new list is never primary. */
export function createWordList(input: WordListInput): Promise<WordList> {
  return invoke("create_word_list", { studyYear: input.studyYear, name: input.name, words: input.words });
}

export function renameWordList(listId: number, name: string): Promise<WordList> {
  return invoke("rename_word_list", { listId, name });
}

/** Replaces all the words of the list. */
export function saveWordListWords(listId: number, words: string[]): Promise<WordList> {
  return invoke("save_word_list_words", { listId, words });
}

export function deleteWordList(listId: number): Promise<void> {
  return invoke("delete_word_list", { listId });
}

/** Returns every list of the year after the change. */
export function setPrimaryWordList(listId: number): Promise<WordList[]> {
  return invoke("set_primary_word_list", { listId });
}
