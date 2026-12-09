# Brief loumath-c10: crowns, replay of a finished game, then the first 3 number games

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md`, `app-informations.md`, the mocks in `src/mocks/` (files 1b, 2, 3, 4, 5). Sub-agents do not inherit this context: give these paths to every worker.

## Inventory
- Engine C4 done: `src/games/` (gameRegistry.ts, nombres-compare/ with CompareGame.vue, compareExerciseGenerator.ts, compareGameDefinition.ts), `src/types/game.ts` (GameDefinition, GeneratorContext {level, numberValue, aids}), `src/views/GameView.vue`, `src/components/GameBilan.vue`, `src/stores/gameEngineStore.ts` (173 of 175 lines: split it before adding code), backend `src-tauri/src/game_series/` (start/record/finish series, timer).
- Tables `progression` (niveau, termine, partie_no) and `couronne` exist (generated). The rule in `app-informations.md`: at level 5 passed, `termine` = 1 and one row is added to `couronne`; "recommencer" = `partie_no` +1, `niveau` 1, `termine` 0, crowns kept; crown count = COUNT of non-deleted `couronne` rows for the student and the game.
- Only one game exists in the registry: nombres.compare. Mocks 2 (Compter), 3 (Mets en ordre), 4 (Plus petit ou plus grand) have no game yet. Level plans are in `app-informations.md` (section "Jeux de nombres").
- Check what is already done (crown insert at the end of level 5, crown display on subject screens, `GameBilan` finished state) before planning; do not redo it.

## Need (client-context C10, C5, C4; request of the user on 2026-12-08)
- Today a student who finished a game cannot start it again without going through the Settings page. Replaying must be possible from the game itself (subject screen and the end-of-game bilan), with no parent step.
- Replaying must not feel easy. The user's words: every restart is harder, based on the number of crowns of that game ("hard x number of crowns"). Decision of the user: "Niveaux plus durs": levels 1 to 5 keep their names and progression, but each crown raises the real difficulty of the exercises (larger N, more trap cases, as in the next level of the plan). Example: with 1 crown, level 1 is like the old level 2.
- Then add the first 3 number games with the engine: Compter (mock 2), Mets en ordre (mock 3), Plus petit ou plus grand (mock 4).

## Objective (testable)
1. Finishing level 5 (7 of 10) adds exactly one crown for that student and game; the crown count shows on the subject screen and the game frame; crowns are never lost.
2. A finished game can be started again from the subject screen and from the bilan with one tap, from level 1, without opening Settings; `termine` resets, `partie_no` goes up, crowns kept.
3. The exercise difficulty depends on level AND crown count through ONE shared rule (one helper and one table, documented in the file), given to every generator through `GeneratorContext` (new field such as the crown count). Check: with 0 crowns level 1 equals today's level 1; with 1 crown, a level 1 exercise has the traits of the plan's level 2 (for Compare: N 20, no dots); the effect is capped at the hardest plan (N 1000 and level 5 traits) and never makes a level impossible. The aids (dots, hints) disappear as the difficulty rises, in line with the plan.
4. The 3 new games are registered in `gameRegistry.ts`, one folder each under `src/games/`, follow their row in the level plan and their mock, work with mouse drag and with tap-then-tap, use the 5 levels, 10 exercises, 7 of 10 rule, and give a French explanation for each mistake in the bilan. The jeu rows already exist (backend inserts the 26 games); texts in `src/locales/`.
5. `npm run build`, `cargo check` and `cargo clippy` outputs are seen; the checks of each worker are listed in results with `passed` only if the output was seen.

## Constraints
- Philosophy: UI -> API client -> API -> domain -> data; one role per file and per folder; short files (under 175 lines); no abbreviated names; no magic values; no dead code; explicit errors.
- Remove the code this change makes unused.
- No new folder or package without the user: the 3 games go in `src/games/<name>/` (approved folder pattern, one subfolder per game). Anything else new: NEEDS_INPUT.
- Do not run `forge` in workers; a schema need is a `DB-NEED` (the schema should already be enough; no new column expected, validate values in code: niveau 1 to 5, exercice_no 1 to 10).
- Validation on client and server; loading, empty and error states in the UI.
- All text in French (Québec) from `src/locales/`, none hard-coded in screens. Failing must be fun and rewarded: no punishing wording. C9 (failure rewards) is NOT part of this run.
- Open content only: any image or sound must be CC0, CC BY, CC BY-SA or MIT and listed in the credits; if unsure, stop and ask. Prefer emoji or CSS shapes already allowed by the project; do not add assets without a licence record.
- Responsive from phone to large desktop; large touch targets; every draggable item also works with tap-then-tap.
- The crown-difficulty rule is a pedagogy choice already confirmed by the user in the form above; do not add other difficulty ideas. Report the final table to the philosopher so the user can see it.
- Suggested order: (1) engine and data: crown insert, replay command, crown count in the series, shared difficulty helper, store split; (2) replay UI and bilan; (3) Compare adapted to the shared rule; (4) the 3 games one after the other, each with its own review check. Stop at the first failure.
- A check counts only if its output was seen. `node scripts/check-rules.mjs` may not exist; say so.
