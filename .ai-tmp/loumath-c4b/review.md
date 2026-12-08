# Review loumath-c4b (exercise stopwatch moved to the backend)

The Architect has no shell. It ran no cargo or npm command; it used worker outputs and Grep.

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src-tauri/src/game_series/ start_exercise_timer, cancel_exercise_timer, exercise_timer_state, exercise_timer_runner, exercise_timer_dto, game_series_constants, mod; start_game_series(+dto) | backend | B1 |
| src-tauri/src/lib.rs (state managed line 29, commands lines 44-45, outside the forge block 56-107) | backend | B1 |
| src/api/exerciseTimer.ts (31), src/types/exerciseTimer.ts (18), src/types/gameSeries.ts (47) | api, types | U1 |
| src/stores/exerciseTimerStore.ts (80), gameEngineStore.ts (173), helpers describeError, exerciseDots, exerciseRecordPayload | store, helpers | U2 |
| src/components/GameStopwatch.vue (12), src/views/GameView.vue (93) | component, view | U2, U3 |

## What respects the rules (output seen)
- Grep `setInterval|setTimeout` in `src/`: no match.
- Grep `stopwatch_seconds|stopwatchSeconds|TICK_MILLISECONDS|handleTimeout` in ts/vue/rs: no match (limit exists once, in the timer command).
- Grep hex colors in `.vue`: no match.
- Line counts seen: all touched files at most 173.
- `lib.rs` opened via Grep: both commands at lines 44-45, outside the forge block.
- No new package, per the B1 report. Grep of two-digit numbers in timer Rust files shows only types and signatures, no magic 60 or 1000.
- Contract written first (results/B1.json) and used by U1 to U3.
- Removed: `stopwatch_seconds` (dto, response, type), the old countdown, props, emit and tick constant in GameStopwatch, `stopwatchSeconds` and `handleTimeout` in GameView, the public `timeOut`.
- `node scripts/check-rules.mjs` does not exist.

## What does not respect the rules, and what to do
- `gameEngineStore.ts` is at 173 of 175 lines (it was 172). Any addition (C9) needs another split first.
- GameStopwatch shows a countdown text (remaining seconds), not elapsed time going forward and no bar. The brief asked for elapsed or remaining time consistent with the mocks; U3 did not compare with the mock. Confirm the look, or ask for a bar.
- Cancel does not happen on "retry", so the limit keeps running while the student retries. This is a U2 choice; confirm.
- B1 cancel takes effect within a second (sleep-based tick), per the worker report.

## Not verified
- B1 reported `cargo check` and `cargo clippy` finished (warnings only in generated files); U3 reported `npm run build` passed (`built in 575ms`, chunk-size warning). The Architect did not re-run them.
- No French sentence check was run outside `src/locales/`; no check of the helper files for abbreviations.
- Not testable without the app: the real timer on screen, the events, the timeout flow, cancel on leaving the page, a stale timer id, the match with the mocks.

## Process
- No DB-NEED, no FAIL, no NEEDS_INPUT, no schema change. Order B1, U1, U2, U3, run one after another (U2 and U3 left the build failing until U3, as planned).

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Run cargo check, cargo clippy, npm run build and play level 4 and 5 | no |
| Choose countdown text, elapsed time or a bar for the stopwatch | yes |
| Confirm the limit keeps running during retries | yes |
| Plan a store split before C9 (173 of 175 lines) | no |
