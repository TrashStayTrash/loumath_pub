import { getStudentSettings } from "../api/settings";
import type { CardsMode, LettersCase, LettersUsed } from "../types/settings";

export interface WordSettings {
  wordListYears: number[];
  wordsPerLevel: number[];
  englishThemes: string[];
  cardsMode: CardsMode;
  lettersUsed: LettersUsed;
  lettersCase: LettersCase;
}

/** The student's word list years, words per level, cards mode and letter choices, read from the saved settings. */
export async function loadWordSettings(studentId: number): Promise<WordSettings> {
  const settings = await getStudentSettings(studentId);
  return {
    wordListYears: settings.word_list_years,
    wordsPerLevel: settings.words_per_level,
    englishThemes: settings.english_themes,
    cardsMode: settings.cards_mode,
    lettersUsed: settings.letters_used,
    lettersCase: settings.letters_case,
  };
}
