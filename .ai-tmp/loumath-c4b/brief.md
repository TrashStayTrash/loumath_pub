# Brief: C4 follow-up, the exercise stopwatch moves to the backend

Project: loumath. Project root: `C:/Users/naqui/OneDrive/Bureau/Lou/loumath` (use absolute paths). Work folder for THIS run: `.ai-tmp/loumath-c4b/`. The folders `.ai-tmp/loumath/`, `loumath-c19/`, `loumath-c2/`, `loumath-c3/`, `loumath-c3b/` and `loumath-c4/` hold finished runs: read `.ai-tmp/loumath-c4/review.md` and `brief.md` first (they list every file concerned), never edit those folders.

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md` (C4, decisions), `app-informations.md` (the "Chronomètre" decision), `.ai-tmp/loumath-c4/review.md`.

## Inventory (from the C4 review)
- Backend `src-tauri/src/game_series/`: `start_game_series` returns `stopwatch_seconds` (null unless the student's setting `aide.chrono` is on and the level is 4 or 5; 60 seconds, a named constant). `record_exercise` accepts a missed exercise with `reponse_donnee` null (so a timeout can be recorded). `lib.rs` has a forge block between `// sqlite-forge:begin` and `// sqlite-forge:end`: never edit inside it.
- Frontend: `src/components/GameStopwatch.vue` runs the countdown on the screen; `src/stores/gameEngineStore.ts` is at 172 of 175 lines (must be split before adding anything); `src/views/GameView.vue`; API in `src/api/gameSeries.ts`; texts in `src/locales/` (each file under 175 lines).
- `exerciseStopwatch.ts` was already deleted as dead code.

## Need
User decision: the TIME is handled by the backend. The backend runs the timer and sends events to the UI, which only displays the time going forward (the user's wording: the backend sends an event to the UI that then displays the time). The screen must no longer run its own countdown.

## Objective (testable)
- Backend, in `src-tauri/src/game_series/` (one file per command, DTOs apart; contract written before UI wiring):
  - `start_exercise_timer(studentId, gameCode)`: decides whether a limit applies (setting `aide.chrono` on, level 4 or 5, same rules as today, 60 seconds as a named constant in the existing constants file), and if so starts ONE timer for the current exercise; returns whether a timer is running and the limit in seconds. Starting a new timer cancels any running one. Unknown student or game: explicit French error.
  - `cancel_exercise_timer()`: stops the running timer (used when the student answers, moves on or leaves the game page).
  - Events sent to the UI: `exercise-timer-tick` every second with the elapsed and remaining seconds and a timer id, and `exercise-timer-expired` once at the limit. Event names and the tick interval are named constants. The UI ignores events of a stale timer id.
  - No new package (use what Tauri already provides, for example a thread with a cancel flag or Tauri's async runtime without adding `tokio` as a dependency); if impossible without a new package, answer `NEEDS_INPUT`. The timer state lives in the existing `AppState` or one dedicated state type, with explicit error handling (no silent catch, no `unwrap` that can panic on the timer path).
  - The limit value must exist in ONE place only: remove `stopwatch_seconds` from the `start_game_series` response if the timer command now supplies the limit (list it under `removed`), or keep it only if the UI still needs it for the first display; decide and justify in the results.
- Frontend:
  - API client function for the 2 commands and a listener for the 2 events in `src/api/gameSeries.ts` (or a new file in `src/api/` if it would exceed 175 lines); types in `src/types/`.
  - `GameStopwatch.vue` only DISPLAYS the elapsed or remaining time received from the events (time going forward, as the user said; the status bar shows the time and a bar or text consistent with the mocks, no own interval or timeout).
  - The engine store starts the timer when each exercise appears (and only asks the backend; the backend decides if a limit applies), cancels it when the student answers or leaves the page, and on `exercise-timer-expired` records the exercise as missed (`reponse_donnee` null, not succeeded) and moves on, exactly as the current timeout behaviour does. Split `gameEngineStore.ts` first so that no file goes above 175 lines (for example move the timer part to its own store or composable with one role).
  - Remove the old countdown code and anything it makes unused; list it under `removed`.
- Unchanged on purpose: level 4 shows the correction only in the bilan (user decision); the correction moments by level; everything else of C4.

Acceptance checks (a check counts only if its output was seen):
- `cargo check` and `cargo clippy` pass in `src-tauri/` (no new warning in hand-written files); `npm run build` passes. The architect has no shell: each worker puts the last real lines of its command output in `results/<id>.json` notes and says if it could not run one.
- Grep outputs: no `setInterval` or `setTimeout` countdown left in `src/components/GameStopwatch.vue` or the engine code (show the empty result); no French sentence in `.vue`/`.ts` outside `src/locales/`; no hex color in `.vue`; `invoke` only in `src/api/` and generated api files; every touched hand-written file at most 175 lines (show counts); no magic numbers (60, 1000) in the code, only named constants.
- `lib.rs`: show the 2 new commands registered outside the forge block (open the file).
- `node scripts/check-rules.mjs` does not exist; say so.
- Not testable without running the app (list under "Not verified"): the real timer on screen, the events, the timeout flow, cancel on leaving the page.

## Decisions already made by the user (do not ask again)
- The timer is in the backend and sends events to the UI; the UI only displays. Level 4 correction only in the bilan. Anything deferred by a decision is never reported as a gap against the mocks.

## Constraints (philosophy and CLAUDE.md)
- Order: contract and backend first, then the UI tasks. Tasks editing the same file run one after the other. Workers never run `forge`.
- Layers UI -> API client -> API -> domain -> data; one role per file and per folder; no new folder without the user's approval; if a file matches no folder, `NEEDS_INPUT`.
- Names say the context and the use, no abbreviations. No magic values, no dead or commented-out code; list everything removed. Explicit error handling, no silent catch. All texts through `readText`, in French (Québec).
- Do not edit `client-context.md`, `CLAUDE.md`, `app-informations.md`, finished `.ai-tmp/` runs, or forge-generated files. Never edit inside the forge block of `lib.rs`.
- Say plainly every rule that could not be respected and everything not verified in `review.md`.
