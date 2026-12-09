import { wordsYear1 } from "./mots1";
import { wordsYear2 } from "./mots2";
import { wordsYear3 } from "./mots3";
import { wordsYear4 } from "./mots4";
import { wordsYear5 } from "./mots5";
import { wordsYear6 } from "./mots6";

const wordsByYear: readonly (readonly string[])[] = [wordsYear1, wordsYear2, wordsYear3, wordsYear4, wordsYear5, wordsYear6];

/** Words of a study year (1 to 6) and of all previous years. */
function wordsUpToYear(studyYear: number): string[] {
  const lastIndex = Math.min(Math.max(Math.trunc(studyYear), 1), wordsByYear.length);
  return wordsByYear.slice(0, lastIndex).flat();
}

/** Words for the student's setting word_list_years: up to the highest chosen year; empty if none chosen. */
export function wordsForSelectedYears(selectedYears: readonly number[]): string[] {
  if (selectedYears.length === 0) return [];
  return wordsUpToYear(Math.max(...selectedYears));
}
