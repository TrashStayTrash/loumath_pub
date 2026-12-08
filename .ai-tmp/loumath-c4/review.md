# Review loumath-c4 (C4 common game engine, game Compare)

The Architect has no shell. It did not run `cargo check`, `cargo clippy` or `npm run build`. It relied on worker outputs, Grep and Grep line counts.

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src-tauri/src/game_series/ (mod, constants, start_game_series + dto + queries, record_exercise + dto + rules + queries, finish_game_series + dto + queries) | backend, new module | B1, B2, B3 |
| src-tauri/src/lib.rs (3 commands registered outside the forge block, reported by workers) | backend | B1 to B3 |
| src/types/game.ts (game contract), src/types/gameSeries.ts, gameBilan.ts, gameFrame.ts | types | U1, U2, U3, U4 |
| src/locales/frGames.ts (63 lines), fr.ts | texts | U1 |
| src/api/gameSeries.ts | api | U4 |
| src/helpers/exerciseRepeatRule.ts, correctionModeByLevel.ts | helpers | U5 |
| src/stores/gameEngineStore.ts (172 lines, 7 state fields) | store | U6 |
| src/components/GameFrame, GameFrameHeader, GameStatusBar, GameBilan, GameStopwatch, GameMessage | components | U2, U3, U9 |
| src/games/gameRegistry.ts, nombres-compare/ (CompareGame.vue 126, compareExerciseGenerator.ts 96, compareGameDefinition.ts) | games (new folder, user-approved) | U7, U8 |
| src/views/GameView.vue (101), src/router/index.ts, src/views/SubjectView.vue | views, router | U9 |

## Contract (written before UI wiring)
Backend contracts are in results/B1.json, B2.json, B3.json. Arguments are camelCase, responses of start and finish are snake_case. All errors are French strings.

## What respects the rules (Grep output seen)
- No hex color in any `.vue` file (empty result).
- `invoke(` only in `src/api/*` and `src/types/generated/*.api.ts`.
- Screens, stores and games never call generated `enfant_*`, `parametre_*`, `progression_*`, `reponse_*` commands (empty result).
- No accented French text in games, game components, helpers or types of the new code (the accent grep listed only locales and generated `entity.ts`; `correctionModeByLevel.ts` and `game.ts` showed up in the file list but a content grep returned nothing).
- Line counts seen: all new `.ts` at most 172 (gameEngineStore.ts 172), CompareGame.vue 126, GameView.vue 101, Rust files at most 66.
- `finish_game_series.rs`: one `with_transaction` at line 29, closed at line 48; constants `FIRST_LEVEL`, `LAST_LEVEL`, `EXERCISES_TO_PASS` used (no magic 7, 10, 5).
- Dead code: the unused `src/helpers/exerciseStopwatch.ts` (found by Grep, no caller) was removed after the worker was sent back once. U7's static props and the `text-primary` class were removed by U8.
- `node scripts/check-rules.mjs` does not exist.

## What does not respect the rules, and what to do
- `results/U9.json` is out of date: its `removed` list does not mention the deleted `exerciseStopwatch.ts`. Not corrected by the Architect (workers own their results). Low impact.
- `gameEngineStore.ts` is at 172 of 175 lines: any addition (for example C9 rewards) needs a split first.
- `gameEngineStore.ts` holds a C9 extension-point comment in `submitAnswer`. It is a note, not commented-out code, kept on purpose.
- Stopwatch (60 s) lives on the backend (`stopwatch_seconds`), the front only runs the timer in `GameStopwatch.vue`. The ten-second timing helper from the plan was dropped as dead. Decide if this split is accepted.
- Level 4 has no « Vérifier » display of the right answer after a wrong answer: the correction appears only in the bilan (U9 assumption).

## Not verified
- `cargo check` and `cargo clippy` were reported passed by B1, B2, B3 (no warning in `game_series`; warnings remain in older or generated code). `npm run build` reported passed by U1 to U9 (only a chunk-size warning). The Architect did not re-run them.
- `lib.rs` was not opened by the Architect; registration outside the forge block is a worker report.
- Not testable without the app: the real game flow, visual match with mocks 2 and 5, the bilan look, correction timing per level, the stopwatch, responsive layout at small and large widths, backend commands against a real database (nothing was run).
- Words and keys: no check that every `frGames.ts` key is used.

## Process
- No `DB-NEED`, no `FAIL`, no `NEEDS_INPUT`. No schema change, so no db task.
- One review send-back: U9 removed the unused stopwatch helper.
- Tasks editing the same files (locales, router, lib.rs) ran one after another.
- Design choices by workers (assumptions): `record_exercise` accepts a missed exercise with `reponse_donnee` null (so a timeout can be recorded); `finish_game_series` rejects a series whose niveau or partie_no differs from the current progression; at levels 4 and 5 the answer is final and the bilan shows the correction; U5's `correctionModeForLevel` falls back to `at_verify` then the first supported mode. Level 5 goes straight to the next question.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Accept or change the stopwatch split (backend decides, front only counts) | yes |
| Accept that level 4 shows the correction only in the bilan | yes |
| Run `cargo check`, `cargo clippy`, `npm run build` and play Compare at each level | no |
| Fix `results/U9.json` `removed` list | no |
| Plan a store split before C9 (store at 172 of 175 lines) | no |
