# Review: settings cleanup

## Files reviewed
Rust (B1): src-tauri/src/settings/{setting_keys,setting_defaults,student_settings_dto,student_settings_reader,student_settings_writer}.rs (storage layer).
Frontend: types/settings.ts, types/game.ts, helpers/{settingsOptions,loadWordSettings,lettersRange}.ts, locales/frSettings.ts, stores/{gameEngineStore,failureReactionStore,mistakesGameStore}.ts, views/{GameView,MistakesView}.vue, games/nombres-ordre, games/mots-mini-dictee, games/lettres-avant-apres, games/lettres-lettre-manquante.

## Respects the rules
- grep read_aloud|tap_to_place in src and src-tauri/src: no match (seen by me).
- Dead code: grep of replaced constants (startIndexRange, MIXED_CASE_LEVEL, level-based case) shows none left.
- Shared range/case rule in one helper (src/helpers/lettersRange.ts); no game imports from another game.
- Settings travel through loadWordSettings into GeneratorContext; mistakes replay uses stored statement, so rebuildMistakeExercise unchanged.
- Mets en ordre generator read by me: both modes handled, at least 2 cards, shuffled differently from the solution.

## Does not respect / to do
- src/stores/gameEngineStore.ts is 191 lines (was 183 before this change; limit 175). A split by domain needs the user's confirmation.

## Not verified (by me)
I have no shell tool. Worker-reported, not seen by me: npm run build, check-texts, check-theme-colors (passed in U1 to U4); cargo check passed, clippy clean in settings files (B1); letter generator sanity script (22500 exercises, no exception). Not run by anyone: node scripts/check-credits.mjs, a Mets en ordre sanity script, scripts/check-rules.mjs (does not exist).

## Process
No DB-NEED. Workers ran in the background, so U2 to U4 were started one after another after each report.

## Summary of actions
- Split gameEngineStore.ts (needs confirmation).
- Run check-credits and an ordre sanity pass.
