import { englishDrawnWords } from "./englishDrawnWords";
import { englishOpenmojiWords } from "./englishOpenmojiWords";
import type { EnglishThemeCode, EnglishWord } from "./englishTypes";

export const englishWords: readonly EnglishWord[] = [...englishOpenmojiWords, ...englishDrawnWords];

export function englishWordsOfThemes(themes: readonly EnglishThemeCode[]): EnglishWord[] {
  return englishWords.filter((entry) => themes.includes(entry.theme));
}
