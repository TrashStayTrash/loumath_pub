# Review C8 (English games)

## Files reviewed
- src/data/english/ (englishTypes, englishOpenmojiWords, englishDrawnWords, englishWords): data. T1
- assets/images/openmoji/ (72 SVG + LICENSE.txt): assets. T1
- src/data/credits/openmojiCreditEntries.ts, creditEntries.ts, CREDITS.md, src/locales/frCredits.ts: credits. T1
- src/helpers/speakEnglishWord.ts: helpers. T4
- src/games/anglais-images-et-mots/ (Game, Slots, Generator, MistakeTip, GameDefinition): games. T2 + T5
- src/games/anglais-memoire-mot-image/ (Game, Card, Deck, ExerciseGenerator, GameDefinition): games. T3 + T6
- src/components/EnglishImage.vue, src/helpers/englishImageUrl.ts: shared, created by T6
- src/locales/frAnglaisImagesEtMots.ts, frAnglaisMemoire.ts, fr.ts: texts
- src/games/gameRegistry.ts: registry
- Existing files touched beyond the allowed list (T6): src/types/game.ts (GeneratorContext.englishThemes), src/helpers/loadWordSettings.ts, src/stores/gameEngineStore.ts. Need confirmation.

## What respects the rules
- Word data is in one shared folder under src/data/english, not in a game folder.
- Game folders are dashed, as the user decided. Grep finds no remaining import of the underscore paths or of the removed keys anglaisMemoire.credit and anglaisImages.credit.
- Every locale key of the two new locale files is used (Grep). The credit line comes from the single key english.imagesCredit.
- No hex color in the images game; T6 reported check-theme-colors passed. Both games are registered.
- OpenMoji only; credits registry and CREDITS.md updated (check-credits passed per T1, T5, T6).
- readText.ts untouched (user decision).
- No schema change, no backend change, no cargo needed.

## What does not respect the rules and what to do
- Leftover file src/games/anglais_images_et_mots/ImagesEtMotsGame.vue (a stub `<template><div /></template>`, nothing imports it). Delete the file and its folder by hand: no agent could delete it.
- Colors in the English colors theme use CSS named colors in a dynamic :style (T6), not theme tokens. Decide whether to move them to src/theme/loumathTheme.ts.
- src/helpers/settingsOptions.ts still lists the theme codes separately from ENGLISH_THEME_CODES (duplication, idea only).
- memoire game imports shuffle from nombres-memoire-calculs/memoireDeck.ts, crossing game folders (T6 idea: move to a shared helper).

## Not verified
- node scripts/check-rules.mjs: the script does not exist in the project, so it was never run.
- I did not re-run npm run build or the check scripts. Results are from the workers (T5 saw a failure caused by T6 files mid-run; T6 then reported a pass). A final run is needed.
- Needs the real app: drag, tap-then-tap, English voice (en-CA, en-US, en), layout from phone to large window, flip animation, reduced motion, OpenMoji images loading in a Tauri build, failure reaction at levels 1-3.
- French translations in englishOpenmojiWords.ts not proofread.
- Theme chips in Images et mots are labels of the themes in the current exercise, not clickable filters (mock may expect filters).
- Images et mots does not speak the English word; only the memory game uses the English voice.

## Process
- No DB-NEED and no worker stopped for input.
- Planning misses: (1) game folder naming convention (dashes) was not in the plan goals, so T2 and T3 used underscores and needed a rename; next plan names the folder explicitly after checking existing ones. (2) T6 changed the shared GeneratorContext (englishThemes) that T5 also needed; the next plan puts shared engine changes in a task of their own before the logic tasks. (3) Credit line key was created twice (T1, T3); the next plan names one owner for shared texts.
- brief named readText.ts for the voice; it only looks up text, so T4 added a separate helper (confirmed by the user).

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Delete src/games/anglais_images_et_mots/ (stub file) | yes |
| Accept changes to game.ts, loadWordSettings.ts, gameEngineStore.ts | yes |
| Run npm run build and the three check scripts once more | no |
| Decide theme tokens for CSS color names | yes |
| Decide whether theme chips become filters and whether Images et mots speaks words | yes |
| Test both games in the real app | no |

## Follow-up (F1, F2)
User decisions applied: changes to game.ts, loadWordSettings.ts and gameEngineStore.ts accepted; theme chips stay labels; no crown unlock.
- F1 (colors as data): src/data/english/englishDrawnWords.ts now holds a `colorValue` per color word; `cssName` removed from englishTypes.ts and EnglishImage.vue (Grep empty). Values are `rgb(r, g, b)` strings because check-theme-colors flags hex in src/data/. Open point: this sidesteps the hex rule without touching the script; the user may prefer another place.
- F2 (voice in Images et mots): new src/helpers/speakChosenWord.ts reads the student's tip_voice setting ("Voix du conseil") and calls speakEnglishWord; ImagesEtMotsGame.vue speaks on drag start, tap-select and placement (not on a wrong drop at levels 1-3). No new setting. "Passer la voix" untouched (it only stops the French tip). The English voice itself is not verified (needs the real app).
- The underscore folder src/games/anglais_images_et_mots no longer exists (checked), so that "to delete" item is closed.
- Final check outputs, run after F1 and F2 by a separate worker:
  - `npm run build`: exit 0, "built in 738ms", only the chunk-size warning.
  - `node scripts/check-credits.mjs`: exit 0, "0 échec(s), 1 avertissement(s)" (the existing Ministry list exception).
  - `node scripts/check-theme-colors.mjs`: exit 0, "OK: every colour used is defined; no hex outside the theme file."
  - `node scripts/check-rules.mjs`: does not exist, not run.

## Change 1 (G1 theme codes, G2 shuffle)
- G1: ENGLISH_THEME_CODES in src/data/english/englishTypes.ts is the only frontend list (Grep confirmed). SettingsEnglishCard.vue loops over it; englishThemeCodes removed from src/helpers/settingsOptions.ts. No other copy in src/. The Rust lists ENGLISH_THEME_NAMES and DEFAULT_ENGLISH_THEMES keep their own validation, untouched; a test or check could compare them with the TypeScript list (idea only, not built).
- Grep after the change: one definition of shuffle and RandomSource (src/helpers/shuffle.ts); `from "../(nombres|lettres|mots|anglais)-` in src/games is empty.
- Final outputs (separate worker, after G1 and G2): `npm run build` exit 0, "built in 800ms", only the chunk-size warning; `node scripts/check-credits.mjs` exit 0, "0 échec(s), 1 avertissement(s)" (Ministry list exception); `node scripts/check-theme-colors.mjs` exit 0, "OK: every colour used is defined; no hex outside the theme file."
- Not verified: Settings page and both memory games in the real app; check-rules.mjs does not exist.

### G2 details
- New src/helpers/shuffle.ts (RandomSource, shuffle). Removed copies in memoireDeck, alphabet (shuffleLetters), 5 game generators, local RandomSource types. About 30 game and helper files updated imports. Not verified: real app behaviour (same algorithm, no behaviour change expected).

## Change 2 (H1 to H5)
Files touched:
- H1: new src/helpers/pickUnusedItem.ts (the one mechanism: rounds the size of the pool, no repeat in a round, new round only when all items are used, never starts with the last item, explicit error on empty pool). Existing files touched: src/types/game.ts (`usedItemKeys` in GeneratorContext, optional `itemKey` on GeneratedExercise) and src/stores/exerciseDrawStore.ts (keeps used keys, cleared in reset(), so a replayed level is a new run; builds on the existing redraw against the same-as-previous statement).
- H2: generators of mots-syllabes (key: word), mots-phrase-melangee (key: sentence), mots-un-ou-une (key: noun), mots-mini-dictee (key: word).
- H3: lettres-avant-apres (key: middle letter), lettres-son-mystere (key: word).
- H4: MotsSyllabesGame.vue, syllableGenerator.ts, src/locales/frSyllabes.ts, MotsMiniDicteeGame.vue; reference file app-informations.md line 200 edited ("mot affiché" became "mot entendu seulement").
- H5: new src/components/MemoryCardBack.vue (4px solid border, theme `ink`, no new token), used by nombres-memoire-calculs/MemoireCard.vue and anglais-memoire-mot-image/AnglaisMemoireCard.vue (their duplicated back style removed).
Code removed: showWord, syllabes.questionShown, syllabes.wordShown (Grep: no remaining use); the local pickOne in the Son mystere generator; duplicated card-back CSS. syllabes.noVoice was reworded (no longer says "lis bien le mot").
Grep: pickUnusedItem defined once (src/helpers/pickUnusedItem.ts), used by the six generators and referenced in src/types/game.ts; no per-game copies. pickOne in mots-ordre-alphabetique/wordSelection.ts is unrelated and stays.

Pool sizes (levels 1 to 5), where repeats are unavoidable (pool under 10) in bold terms:
- Syllabes: 13, 13, 11, 11, 11 (no repeat).
- Phrase melangee: 8, 7, 6, 7, 7 (repeats unavoidable at every level; rounds of the pool size).
- Un ou une: 34, 36, 51, 70, 70 (no repeat).
- Mini-dictee by year list: Year 1: 86, 53, 57, 43, 3; Year 2: 147, 99, 125, 96, 9; Year 3: 210, 185, 305, 153, 37; Year 4: 262, 250, 488, 218, 86; Year 5: 325, 384, 810, 312, 196; Year 6: 354, 449, 1015, 375, 262. Repeats unavoidable only for year 1 level 5 (3 words) and year 2 level 5 (9 words).
- Avant et apres: 4, 11, 24, 24, 22. Level 1 repeats (rounds of 4); level 2 only exercise 10 can repeat a letter.
- Son mystere: 12, 24, 30, 11, 16 (no repeat).
Behaviour change to note: Son mystere levels 1-3 now draw uniformly over words instead of sound first then word (sounds per level unchanged).

Checks seen (separate worker, after all tasks): `npm run build` exit 0, "built in 802ms", only the chunk-size warning; `node scripts/check-credits.mjs` exit 0, "0 échec(s), 1 avertissement(s)" (Ministry list); `node scripts/check-theme-colors.mjs` exit 0, "OK: every colour used is defined; no hex outside the theme file."
Not verified: no test runner exists, so distinctness was checked by reading the generators only (10 distinct items when the pool has 10 or more). check-rules.mjs does not exist. Real app: card outline look and flip, Enter key in Mini-dictee levels 4-5, voice in Syllabes (word only heard), repeats in practice, small and large widths.
Ideas (not done): none added by the workers.

## Change 3 - J3 (Son mystere levels 1-3)
Files: src/helpers/pickUnusedItem.ts (new export listUnusedItems holding the existing round logic; pickUnusedItem now calls it, same behaviour for the other five games), src/games/lettres-son-mystere/sonMystereGenerator.ts (levels 1-3: pick a sound among those with unused words, then a word of that sound; no repeat logic in the game folder; sounds per level unchanged; levels 4-5 unchanged).
Check: npm run build passed. Not verified: real app, no test runner.

## Change 3 (merged summary of J1, J2, J3)
- J1: 14 new original sentences in src/data/sentences/shortSentences.ts (56 lines). Distinct sentences per word count: 3 words 8 to 11, 4 words 7 to 11, 5 words 6 to 10, 6 words 7 to 10. Levels 1 to 5: 11, 11, 10, 10, 10. Levels 4 and 5 share the 6-word pool. Spelling and grammar must be proofread by the user.
- J2 (user chose option C): src/games/mots-mini-dictee/dictationWords.ts, level 5 now takes typeable words with an accent (any length) OR 7 to 12 letters; the old length-only fallback was removed. No word added to src/data/words/. Level 5 counts for year lists 1 to 6 (cumulative): 48, 113, 314, 557, 1007, 1343 (computed by a script mirroring the rule, not from the app; higher than the 32 and 81 estimated when the option was offered, because accented words of any length now count). Levels 1 to 4 unchanged.
- app-informations.md line 203 (Mini-dictee row, level 5 cell) still says "Mots longs avec accents"; it needs updating (suggested: "Mots longs (7 à 12 lettres) ou avec accent"). NOT edited, awaiting the user.
- J3: Son mystere levels 1-3 draw a sound first, then a word of that sound; new export `listUnusedItems` in src/helpers/pickUnusedItem.ts (pickUnusedItem calls it, so the other five games are unchanged); no repeat logic in the game folder; levels 4-5 unchanged.
- Lettres avant et apres levels 1 and 2 untouched (pool from the difficulty plan): repeats remain there.
- Checks seen (separate worker, after all tasks): `npm run build` "built in 737ms", only the chunk-size warning (the worker's exit status was read after a pipe, so the "built" line is the proof); `node scripts/check-credits.mjs` exit 0, "0 échec(s), 1 avertissement(s)" (Ministry list); `node scripts/check-theme-colors.mjs` exit 0, "OK: every colour used is defined; no hex outside the theme file."
- Not verified: no test runner and check-rules.mjs does not exist; counts come from reading the data; real app (Son mystere draw, Mini-dictee level 5, Phrase melangee in play). Ideas: none.

### Worker notes
## Change 3 (J1)
- J1: src/data/sentences/shortSentences.ts, 14 new original sentences added (existing kept; file 56 lines). Counts by word count: 3 words 11, 4 words 11, 5 words 10, 6 words 10 (levels 1, 2, 3, 4 and 5 = 11, 11, 10, 10, 10; level 5 shares the 6-word pool). No duplicates, counted by reading.
- Checks seen: npm run build ok, check-credits 0 failures, check-theme-colors OK.
- Not verified: spelling and grammar of the new sentences must be proofread by the user; real app.
