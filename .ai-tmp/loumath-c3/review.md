# Review loumath-c3 (C3 settings, C23 responsive, C24 cleanup)

The Architect had no shell tool. It did not re-run `cargo check`, `cargo clippy` or `npm run build`. It relied on the worker outputs and on Grep.

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src-tauri/src/settings/ (12 files: mod, setting_keys, setting_defaults, setting_rules, setting_values, student_settings_dto, save_student_settings_dto, student_settings_reader, student_settings_writer, get/save/reset_student_settings) | backend, one file per command, DTOs apart | B1, B2 |
| src-tauri/src/lib.rs (registration outside the forge block) | backend | B1, B2 |
| src-tauri/src/stats/enabled_game_filter.rs, get_subject_games.rs, get_subject_summaries.rs | stats | B3 |
| src-tauri/src/students/student_dto.rs (`student_from_row`), list_students.rs, student_queries.rs | backend | B4 |
| src/api/settings.ts, src/types/settings.ts | api, types | L1 |
| src/helpers/settingsValidation.ts, settingsDefaults.ts, settingsOptions.ts | helpers | L1, L2 |
| src/stores/settingsStore.ts (67 lines, 6 state fields) | stores | L1 |
| src/components/Settings*.vue (12 files, including SettingsStudentsSection and SettingsUpdatesSection) | components | S1, U2, L2 |
| src/views/SettingsView.vue (103 lines), HomeView, StudentsView, SubjectView, NewStudentView | views | U1, L2 |
| src/locales/fr.ts | texts | all ui tasks |

## What respects the rules (verified by Grep)
- No hex color in any `.vue` file.
- `invoke(` appears only in `src/api/` and `src/types/generated/*.api.ts`. No screen calls the generated `parametre_*` or `enfant_*` commands.
- French accented text appears only in `src/locales/fr.ts`, plus `types/generated/entity.ts`, which is generated.
- Every hand-written file is under 175 lines. The largest are `SettingsStudentsSection.vue` (135), `fr.ts` (207, see below) and `SettingsView.vue` (103). The `settings/` Rust files are at most 92 lines.
- Save and reset run through `with_transaction` (`save_student_settings.rs:23`, `reset_student_settings.rs:19`). Save upserts every key inside that single transaction.
- The game filter is SQL, in `stats/enabled_game_filter.rs`: `NOT EXISTS (... cle = :game_prefix || j.code AND valeur = '0' ...)`. A missing row means the game is enabled, and `ORDER BY j.id` is kept.
- Settings code sits in its own `settings/` folder. This is a new folder inside the backend layer map, and `students/` and `stats/` already exist as models for it.
- `node scripts/check-rules.mjs` does not exist.

## What does not respect the rules, and what to do
- `src/locales/fr.ts` is 207 lines, over the 175 limit. The Architect did not see this reported by any worker. Propose a split of the text file, for example one locale file per domain. This needs a user decision because the layer map has no such folder. Check whether `scripts/check-rules.mjs` or earlier runs exempt this file.
- `settingsDefaults.ts` is a client copy of the Rust defaults, so the two can drift. L2 states they match, and the Architect did not compare them. The cause is that no backend command returns defaults without deleting the stored rows. Option: add a read-only `get_default_student_settings` command (needs confirmation).
- `reset_student_settings` exists in the backend but no UI calls it. This is by design: the « Valeurs par défaut » button only fills the form. Decide whether to keep the command.
- `crown_total` in `get_subject_summaries` still counts every crown of the subject, including crowns of disabled games. The brief asked to filter only game_count and finished_count. Confirm this is intended.
- U1 added no shared layout-constants file. The `clamp()` values are written in each view, and the brief asked for shared constants. Fix: one small task to extract them.
- U2: `SettingsStudentsSection.vue` has no props and reads `studentStore` directly. The rule says components get data through props. Fix: move the store access to the view, or accept it as a section wrapper.
- L2 reloads the form when a student's school year changes, so unsaved edits are lost silently. Consider a warning.

## Not verified
- `cargo check`, `cargo clippy` and `npm run build` were reported as passed by the workers, with their output seen by them. The Architect did not re-run them (no shell).
- Nothing was run in the app: the real flow, the visual match with mock 0, every screen at 360 px, tablet and 1920 px widths, the centering of the « Nouvel élève » card, the word-list dialog, and the game filter on screen.
- The SQL queries were never run against a real database.
- Dead-code removal beyond the workers' own lists was not checked in full. A Grep on the old `settings.*` keys showed no use.
- The 175-line check of every touched file was done by the Architect through line counts only. Rust files other than `settings/` were not counted.

## Process
- No `DB-NEED` and no worker `FAIL`. The brief's no-schema-change decision held, so no db task was planned.
- S1 and U1 ran in parallel and both edited `fr.ts` (U1 added no keys, S1 used the `settingsPage.` prefix). Neither caused a conflict. L2 needed a cleanup of S1's placeholder keys, so a future plan should give the style task real data names (`jeu.nom`) instead of 26 placeholder keys.
- The brief put the UI style tasks in parallel with the backend. U2 was serialized after U1 because both edit `SettingsView.vue`.
- Planning gap: no backend defaults-read command was planned, which led to the duplicated client defaults.

## Assumed bounds to confirm with the user
- N: integer from 1 to 1000 (brief).
- Words per level: integer from 2 to 10 (assumed by B1).
- Word-list years: 1 to 6.
- Empty selections of English themes or word lists are allowed by the server.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Confirm the words-per-level bounds (2 to 10) | yes |
| Decide how to bring `fr.ts` under 175 lines | yes (new folder or split) |
| Decide on a backend command for the defaults (removes the duplicated client copy) | yes |
| Decide whether crown_total should ignore disabled games | yes |
| Extract shared layout constants (clamp values) | no |
| Run the app and check the visual items above | no |
