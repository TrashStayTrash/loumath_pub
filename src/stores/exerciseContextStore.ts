import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { computeCrownDifficulty } from "../helpers/crownDifficulty";
import { loadYearListWords, type YearListWords } from "../helpers/dictationWordMix";
import { loadWordSettings, type WordSettings } from "../helpers/loadWordSettings";
import type { GameLevel } from "../types/game";
import type { StartedGameSeries } from "../types/gameSeries";
import { useDictationListsStore } from "./dictationListsStore";

/** Everything an exercise draw needs besides the game: student word settings, year lists and crown difficulty. */
export const useExerciseContextStore = defineStore("exerciseContext", () => {
  const listsStore = useDictationListsStore();
  const startedSeries = ref<StartedGameSeries | null>(null);
  const wordSettings = ref<WordSettings>({
    wordListYears: [], wordsPerLevel: [], englishThemes: [], cardsMode: "selon_niveau", lettersUsed: "alphabet_complet", lettersCase: "majuscules",
  });
  const yearLists = ref<YearListWords>({ primaryWords: [], otherListsWords: [] });

  const difficulty = computed(() => {
    const started = startedSeries.value;
    if (started === null) return null;
    return computeCrownDifficulty(started.niveau as GameLevel, started.crown_count, started.number_levels, started.help);
  });

  /** Remembers the started series the difficulty is computed from (null clears it). */
  function setSeries(started: StartedGameSeries | null): void {
    startedSeries.value = started;
  }

  async function load(studentId: number, year: number | null): Promise<void> {
    wordSettings.value = await loadWordSettings(studentId);
    yearLists.value = await loadYearListWords(listsStore, year);
  }

  /** The full input of one exercise draw, or null before a series is started. */
  function buildDrawInput(level: GameLevel) {
    const current = difficulty.value;
    if (current === null) return null;
    return {
      level, ...wordSettings.value, ...current,
      primaryListWords: yearLists.value.primaryWords, otherListsWords: yearLists.value.otherListsWords,
    };
  }

  return { difficulty, setSeries, load, buildDrawInput };
});
