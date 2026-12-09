# Review loumath-c9 (rewarding failure)

## Files reviewed (file, layer, origin)
- src-tauri/src/game_series/list_failed_exercises.rs, failed_exercise_queries.rs, failed_exercise_dto.rs, mod.rs, lib.rs (backend game_series; B1)
- src/helpers/playGentleOops.ts, speakTip.ts (helpers; H1), rebuildMistakeExercise.ts (helpers; U6)
- src/components/ShakeArea.vue, FailureTip.vue, CourageStar.vue (components; U1), GameBilan.vue (U5)
- src/locales/frFailure.ts, frMistakes.ts, fr.ts (locales; U1, U2, U7)
- src/stores/failureReactionStore.ts, gameEngineStore.ts (172 lines), mistakesGameStore.ts (stores; U3, U6, U7)
- src/api/mistakes.ts, src/types/mistakes.ts (api, types; U6)
- src/views/GameView.vue (123 lines), MistakesView.vue, SubjectView.vue, src/router/index.ts (views, router; U2, U4, U5, U7)

## What respects the rules
- No schema change, no new package, no new folder, no audio file (sound generated with Web Audio, no licence needed).
- Scoring, levels and crowns untouched; stars are a counter only.
- Texts come from src/locales; no silent catch in speech or sound helpers; unused locale keys removed by U7.
- Subject button shows or kindly hides by failed count; load error handled with an exposed error state.

## What does not respect the rules and what to do
- speakTip.ts exported canSpeakTip without outside use: sent back to H1 for removal (see Summary; confirm in its reply).
- helpers/ holds two helpers with side effects (audio, speech); layers.md says helpers are pure. No better folder exists. Decision for the user.
- rebuildMistakeExercise.ts has `catch { return null }` for bad JSON (handled state: row skipped), acceptable but skipped rows are silent.

## Not verified
- scripts/check-rules.mjs does not exist: not run anywhere.
- cargo check passed and clippy was clean in the new files (B1 report); the backend command was not run on a real database.
- npm run build passed (U7, last run), but it was not rerun after the canSpeakTip fix unless H1 confirms.
- Sound, speech, shake and star animation were never played or seen; the mistakes screen and button were not viewed.

## Process
- No DB-NEED, no planning miss, no FAIL. Architect added an extra U7 instruction to remove a silent catch found in U6.

## Decisions and proposals for the user
- Reaction (shake, sound, tip) fires only in retry modes, levels 1 to 3: at levels 4 and 5 the correction is hidden until the bilan. Objective said "each of the 4 games"; levels 4-5 are excluded on purpose. Possible: shake and sound without tip at levels 4-5.
- Mini-game limit: last 10 distinct failed statements per subject, excluding any later answered right in a normal series. Mini-game results are not stored, so a mistake stays listed until it is passed in a normal series.
- Failed exercises of games disabled in settings can still appear.
- First tip may be text only if speech voices load late.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Play the game and check sound, voice, shake, star, bilan chip, mistakes screen | yes |
| Decide on helpers with side effects | yes |
| Decide on reaction at levels 4-5 | yes |
| Decide whether to filter disabled games from the mini-game | yes |
