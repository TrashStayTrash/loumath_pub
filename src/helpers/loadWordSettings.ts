import { getStudentSettings } from "../api/settings";

export interface WordSettings {
  wordListYears: number[];
  wordsPerLevel: number[];
  englishThemes: string[];
}

/** The student's word list years and words per level, read from the saved settings. */
export async function loadWordSettings(studentId: number): Promise<WordSettings> {
  const settings = await getStudentSettings(studentId);
  return { wordListYears: settings.word_list_years, wordsPerLevel: settings.words_per_level, englishThemes: settings.english_themes };
}
