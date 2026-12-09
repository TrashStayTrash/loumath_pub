/** Mirrors the Rust WordListDto (camelCase JSON). */
export interface WordList {
  id: number;
  studyYear: number;
  name: string;
  isPrimary: boolean;
  words: string[];
}

export interface WordListInput {
  studyYear: number;
  name: string;
  words: string[];
}
