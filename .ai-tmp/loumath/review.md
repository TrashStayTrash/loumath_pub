# Review C1 (loumath)

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| forge.json (gitignored), src-tauri/src/schema, models, business, commands/generated, enums, src/types/generated | generated | D1 (forge) |
| src-tauri/src/error.rs, db.rs, state.rs | backend shared | B1 |
| src-tauri/src/storage/database.rs, seed_games.rs | storage | B1 |
| src-tauri/src/stats/get_subject_summaries.rs, subject_summary_dto.rs | stats | B2 |
| src-tauri/src/stats/get_subject_games.rs, subject_games_dto.rs | stats | B3 |
| src-tauri/src/lib.rs | backend | B1, B2, B3 (greet removed) |
| src/main.ts, App.vue, router/index.ts, assets/fonts/* | root, router, assets | U0 |
| src/views/HomeView.vue, components/SubjectCard.vue | views, components | U1, U3 |
| src/views/SubjectView.vue, components/GameCard, LevelDots, CrownBadge, SubjectHeader, helpers/gameCatalogue.ts | views, components, helpers | U2, U4 |
| src/types/subjectSummary.ts, api/subjectSummary.ts, stores/subjectSummaryStore.ts | types, api, stores | U3 |
| src/types/subjectGames.ts, api/subjectGames.ts, stores/subjectGamesStore.ts | types, api, stores | U4 |

## What respects the rules
- `invoke` appears only in `src/api/` and in `src/types/generated/*.api.ts`.
- Hex colors appear only in the Vuetify theme in `src/main.ts`, not in `.vue` files.
- The greet demo is gone from `lib.rs` and from the `src` files I searched (no match).
- The two stats commands are registered in `generate_handler!`. One file per command, DTOs in their own files.
- The 26 game seed is idempotent and keyed on `jeu.code`, run by the backend (per the user's decision).
- The user allowed `src/router/`.
- Each worker reported its build or clippy result (see "Not verified" for what I did not see myself).

## What does not respect the rules and what to do
- `src-tauri/src/lib.rs.bak` still contains the greet demo. It is a leftover, probably from forge. Delete it after the user confirms.
- `src/api/update.ts` and the `updater/` Rust module are not wired into `lib.rs`. B1 reports this was already the case, and I did not re-check it. Wiring the updater is outside C1; confirm with the user.
- Subject titles and descriptions are hard-coded in `HomeView.vue`, while game descriptions are in `gameCatalogue.ts`. Move the subject texts to the UI catalogue in a later cleanup.
- `subjectGamesStore` is a new store, one per business domain, which the architect confirms as consistent with `layers.md`.
- Dead-code warnings come from generated files (`schema`, `models`, `business`). I did not edit them. They are not a hand-written finding.

## Deviations from app-informations.md (forge option b, chosen by the user)
- Each table has extra columns: id, created_at, updated_at, deleted_at, sync_status. Queries filter `deleted_at IS NULL`.
- `jeu.id` is an integer. The text id (for example `nombres.compare`) is the unique column `jeu.code`. `jeu_id` elsewhere is an integer foreign key.
- There are no CHECK constraints. `annee_etude` 1-6, `niveau` 1-5 and `exercice_no` 1-10 must be validated in code.
- `idx_reponse_serie` is created at startup by the backend, not by forge.
- `progression` is read as one row per student and game, with the highest `partie_no` as current state (consistent with the doc).

## Not verified
- `node scripts/check-rules.mjs` does not exist, so it was not run. File-length and naming limits were not checked by a tool.
- The workers reported `cargo check`, `cargo clippy` and `npm run build` as passed. I did not rerun them.
- I did not open the 5 mocks against the running app, so visual match is unverified. U4 did not open the mock images either. It took names and order from the plan list.
- The app was not launched. Loading, empty and error states, the real database file, and the 26 seeded rows (checked with sqlite3) were not seen.
- Active student behavior (first `enfant` row, zeros if none) was reported by B2 and B3, not tested by me.
- Not tested: the gear and credits links go to `/parametres` and `/credits`, which do not exist yet.

## Process
- D1 stopped twice for the user's own confirmation. The db-agent refused relayed answers and has no AskUserQuestion. Next time, the philosopher should obtain the user's confirmation for the db path, forge generation and seeding before the architect starts, so D1 is not blocked.
- U2 guessed the game ids because D1 had not yet fixed them. The next plan should pass the confirmed `jeu.code` list to the style task, or make the catalogue a logic-phase concern.
- The planning missed that forge adds columns and an integer `jeu.id`. Add the forge conventions to the brief for db-agent tasks.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Delete `src-tauri/src/lib.rs.bak` | yes |
| Decide whether to wire `updater/` into `lib.rs` | yes |
| Run the app and verify the 7 database objects, the 26 rows and the 5 mocks | no |
| Move subject texts out of `HomeView.vue` into the catalogue | yes |
| Add code validation for annee_etude, niveau and exercice_no when those writes are built | no |
