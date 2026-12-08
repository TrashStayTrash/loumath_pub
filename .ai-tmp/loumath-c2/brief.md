# Brief: C2 (student profiles)

Project: loumath. Project root: `C:/Users/naqui/OneDrive/Bureau/Lou/loumath` (use absolute paths). Work folder for THIS run: `.ai-tmp/loumath-c2/`. The folders `.ai-tmp/loumath/` (C1 run) and `.ai-tmp/loumath-c19/` (texts and updater run) hold finished runs: read their `review.md` for context, never edit them.

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md` (items C2, C12, C18, decisions), `app-informations.md` (schema as really generated), `.ai-tmp/loumath/review.md`, `.ai-tmp/loumath-c19/review.md`, and the mocks `src/mocks/1. Page de démarrage.png` and `src/mocks/0. Paramètres (parents).png` (style reference). There is NO mock for the profile screens: they are designed in the same style (colours, fonts, rounded white cards, big targets) as the start screen, from the description below, which the user approved.

## Inventory (seen by the philosopher)
- Built: start screen and 4 subject screens (`HomeView.vue`, `SubjectView.vue`, components), `/parametres` page (`SettingsView.vue`, only the « Mises à jour » section, `UpdateCard.vue`), `src/locales/fr.ts` + `src/helpers/readText.ts` (all UI texts, typed keys), `src/router/index.ts`, stores (`subjectSummaryStore`, `subjectGamesStore`, `updateStore`), `src/api/`, `src/types/`, Vuetify theme in `src/main.ts`.
- Backend: `src-tauri/src/stats/` (`get_subject_summaries`, `get_subject_games`, one file per command, DTOs in their own files), `storage/`, `db.rs`, `state.rs`, `error.rs`, forge-generated layers (`schema`, `models`, `business`, `commands/generated`, `enums`, `src/types/generated`). `lib.rs` has a forge block between `// sqlite-forge:begin` and `// sqlite-forge:end`: never edit inside it.
- Table `enfant` exists (forge): common columns (id, created_at, updated_at, deleted_at, sync_status) + `prenom` TEXT NOT NULL, `annee_etude` INTEGER NOT NULL (no CHECK). Tables `progression`, `couronne`, `reponse`, `parametre` reference `enfant_id` (integer, no foreign key declared). Generated `enfant_*` commands exist but have NO validation: the screens must NOT call them.
- Today the two stats commands read "the first `enfant` row" as active student (zeros if none). C2 replaces this.

## Need (client-context item C2, with C18 for the year validation)
Several student profiles per computer, chosen at each launch, with separate progress per student.

## Objective (testable)
### Flow
- At every launch the app opens on `/eleves` « Qui joue aujourd’hui ? ». The choice is kept in memory only (a store), never saved between launches. Routes that need a student (`/`, `/matiere/:matiere`) redirect to `/eleves` when none is chosen (route guard). `/parametres` does not need a student.
- After a student is chosen, the start screen loads that student's progress. A small chip at the top of the start screen shows « Salut, Léa ! » (the student's first name) with a button « Changer d’élève » that goes back to `/eleves`. Adding this chip is a user-approved departure from the start mock.
### Screens (new, in the start-screen style, French Québec, big touch-friendly targets, mouse and touch)
1. `/eleves`: a big white rounded card per student (first name large, below it the year, e.g. « 1re année »), and a large « Nouvel élève » card with a + sign. No student yet: only that card, with the message « Crée ton premier profil ! ». Loading, empty and error states handled.
2. `/eleves/nouveau`: first-name field; six big number buttons 1 to 6 for the school year (no dropdown; shown as « 1re », « 2e », … ); buttons « Créer » and « Retour »; friendly French messages for an empty or too-long name or no year chosen (no punishing wording). After creation the new student becomes the active student and the app goes to the start screen.
3. `/parametres`: add a section « Élèves » (the « Mises à jour » section stays). It lists each student with « Modifier » (first name and year) and « Supprimer ». A parent check opens before these actions: a multiplication question such as « 7 × 8 = ? » with factors from 6 to 9, new at each check, answered by typing; it stays unlocked until the user leaves `/parametres` (reset on leave, like the update consent). « Supprimer » asks confirmation (default button « Garder ») and warns that the progress and crowns of that student will be lost. If the deleted student is the active one, the active student is cleared.
### Backend
- New module `src-tauri/src/students/`, same layout as `stats/` (one file per command, DTOs in their own files): list students, create, update, delete. Server-side validation: first name trimmed, not empty, at most 30 characters; `annee_etude` between 1 and 6 (this covers C18 for students); unknown id gives an explicit error. The same rules are validated on the client.
- Delete ERASES everything for that student in ONE transaction: the `enfant` row and all `progression`, `couronne`, `reponse` and `parametre` rows with that `enfant_id` (real DELETE, not soft delete). This is a user decision (Law 25). Rows already soft-deleted for that student are erased too.
- `get_subject_summaries` and `get_subject_games` take the chosen student's id as an argument instead of reading the first `enfant` row. Unknown student id: explicit error. Update the API client, types and stores accordingly.
- Contract (command names, arguments, responses, errors) written before UI wiring. No schema change: db-agent is NOT needed; if a database need appears, answer `NEEDS_INPUT: DB-NEED: ...`.

Acceptance checks (a check counts only if its output was seen):
- `cargo check` and `cargo clippy` pass in `src-tauri/`; `npm run build` passes.
- Grep: no French sentence typed in `.vue` or `.ts` outside `src/locales/fr.ts`; no hex color in `.vue`; `invoke` only in `src/api/`; the screens never call `enfant_*` generated commands.
- The delete transaction covers the 5 tables (show the code lines).
- `node scripts/check-rules.mjs` does not exist; say so.
- Not testable without running the app (list under "Not verified"): the real flow, visual look of the 3 screens and the chip, the multiplication check, delete.

## Decisions already made by the user (do not ask again)
- Profile screens designed in the start-screen style, plan approved. No profile mock.
- Choose the student at every launch; nothing saved between launches.
- Rename and delete only from `/parametres`, behind the multiplication parent check. Delete erases all data of that student, after confirmation.
- Parental consent at creation is NOT in C2 (it stays in C12): the create form has no consent checkbox.
- Do not report anything deferred by a decision as a gap against the mocks (settings sections for C3, credits page for C14).
- Not building now, ideas that need the user's confirmation first: avatars, a nickname hint, saving the last student.

## Constraints (philosophy and CLAUDE.md)
- Order: backend (students module, then stats commands with the student id), then UI style, then UI logic, then the settings section. Workers never run `forge`.
- Layers UI -> API client -> API -> domain -> data; one role per file and per folder. If a new file matches no folder, stop and ask (NEEDS_INPUT). New folders only if the user approves.
- Names say the context and the use, no abbreviations. No magic values (30, 1 to 6, 6 to 9 are named constants). No dead or commented-out code; remove what becomes unused (e.g. the "first enfant row" logic) and list it under `removed`. Explicit error handling, no silent catch. Validate on client and server. All texts through `readText` and `fr.ts`.
- Do not edit `client-context.md`, `CLAUDE.md`, `app-informations.md`, the finished `.ai-tmp/` runs, or forge-generated files.
- All user-facing text in French (Québec); failing must be fun: no punishing wording. Law 25: minimal data, local only, no account.
- Say plainly every rule that could not be respected and everything not verified in `review.md`.
