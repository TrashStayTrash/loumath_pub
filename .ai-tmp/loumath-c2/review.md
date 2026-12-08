# Review C2 (student profiles)

## Files reviewed (file, layer, origin)
- `src-tauri/src/students/` (mod, student_dto, student_rules, student_queries, list/create/update/delete_student): backend module, layout of `stats/` (B1, new module named in the brief).
- `src-tauri/src/stats/get_subject_summaries.rs`, `get_subject_games.rs`: stats, take `studentId` (B2).
- `src-tauri/src/lib.rs`: commands registered outside the forge block (B1).
- `src/types/students.ts`, `src/api/students.ts`, `src/helpers/studentValidation.ts`, `src/helpers/parentCheck.ts`, `src/stores/studentStore.ts` (L0, L4).
- `src/api/subjectSummary.ts`, `subjectGames.ts`, their stores, `src/router/index.ts` (guard) (L0).
- `src/views/StudentsView.vue`, `NewStudentView.vue`, `SettingsView.vue`, `HomeView.vue` (S1-S4, L1-L4).
- `src/components/StudentCard`, `YearButtons`, `StudentChip`, `StudentSettingsList`, `ParentCheckDialog`, `EditStudentDialog`, `DeleteStudentDialog` (.vue).
- `src/locales/fr.ts`, `src/helpers/readText.ts`.

## What respects the rules
- `invoke` appears only in `src/api/` (Grep seen). The screens never call `enfant_*` generated commands (Grep: no match).
- No hex color in `.vue`; hex appears only in the theme in `src/main.ts` (Grep seen).
- Delete covers the 5 tables in one `with_transaction`: `src-tauri/src/students/delete_student.rs` lines 9-15 (the 5 DELETEs) and 24-30 (loop inside the transaction, after `ensure_student_exists`). Real DELETE, soft-deleted rows included.
- Server validation constants named (`FIRST_NAME_MAX_LENGTH` 30, `STUDY_YEAR_MIN`/`MAX` 1/6); unknown id gives `enfant <id> introuvable`.
- The "first enfant row" lookup and the redundant `child_id` alias are gone from `stats/` (Grep: no match). The only remaining `LIMIT 1` is in a sub-query for the current level.
- Dead code removed: placeholder arrays in views, `students.placeholder*` keys, `home.studentPlaceholderName`, duplicate `editStudent.year.*` keys, old toggle in `EditStudentDialog`.
- Hand-written files are well under 175 lines (largest `SettingsView.vue` 168, `NewStudentView.vue` 100, `HomeView.vue` 91). `studentStore.ts` is 54 lines.
- Contract: B1 and B2 wrote it in `results/B1.json` and `results/B2.json` before the UI logic tasks.

## What does not respect the rules and what to do
- Two files map the `enfant` row to `StudentDto` separately (`list_students.rs`, `student_queries.rs`): duplication. Share one mapping function (small follow-up task for bck-agent).
- `SettingsView.vue` is at 168 of 175 lines; the next addition (C3 settings sections) must move the Students section to its own component first.
- I did not confirm by Grep that no French sentence sits in `.vue` or `.ts` outside `fr.ts`. My regex only matched `fr.ts`, which is weak evidence. A manual pass is needed.

## Not verified
- `node scripts/check-rules.mjs`: does not exist (confirmed by workers), so not run.
- I did not run `cargo check`, `cargo clippy` or `npm run build` myself. The workers report them passed (B1, B2 cargo check and clippy; S1-S4 and L0-L4 npm run build). L1's first build hit a Vite lock from a parallel build and passed on the second try. The last build was run by L1 after the final `fr.ts` edit.
- Not testable without running the app: the real flow (launch on `/eleves`, choose, create, guard redirects), the look of the three screens and the chip, the multiplication check and its reset on leaving `/parametres`, rename, delete and active-student clearing. Commands were not run against a real database.
- Visual match with the start mock: no worker looked at it in the running app.

## Process
- No worker stop for a `DB-NEED`; no schema change was needed, as planned.
- Parallel edits to `fr.ts` by S1-S4 and L1-L4 caused no duplicate-key build failure, but produced two leftovers that two workers had to remove later: duplicate year labels (S2 and S3) and unused placeholder keys (L1). Next plan: give each parallel task its own section prefix and say who owns shared keys, or serialize tasks that touch `fr.ts`.
- B2 and L1 were sent back once each (alias, unused keys); both fixed.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Share the `enfant` to `StudentDto` mapping between `list_students.rs` and `student_queries.rs` | no |
| Manual Grep pass for French text outside `fr.ts` | no |
| Run the app and test the flow, the delete and the parent check | yes (user) |
| Extract the Students section from `SettingsView.vue` before C3 | no |
