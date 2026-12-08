# Brief: C3 (Paramètres parent/enseignant) + C23 (responsive pass) + C24 (cleanup)

Project: loumath. Project root: `C:/Users/naqui/OneDrive/Bureau/Lou/loumath` (use absolute paths). Work folder for THIS run: `.ai-tmp/loumath-c3/`. The folders `.ai-tmp/loumath/`, `.ai-tmp/loumath-c19/` and `.ai-tmp/loumath-c2/` hold finished runs: read their `review.md` for context, never edit them.

Read first (sub-agents do not inherit context): `CLAUDE.md` (note the new rule "Always responsive"), `client-context.md` (items C3, C18, C23, C24 and all decisions), `app-informations.md` (real schema, parametre table), `.ai-tmp/loumath-c2/review.md`, `.ai-tmp/loumath-c19/review.md`, and the mock `src/mocks/0. Paramètres (parents).png` (open with Read; it is the visual source of truth for C3). Also look at `src/mocks/1. Page de démarrage.png` for the header style.

## Inventory (seen by the philosopher)
- Built: start screen, 4 subject screens, `/eleves`, `/eleves/nouveau`, `/parametres` (`SettingsView.vue`, 168 of 175 lines: sections « Élèves » via `StudentSettingsList`, `ParentCheckDialog`, `EditStudentDialog`, `DeleteStudentDialog`, and « Mises à jour » via `UpdateCard`), `src/locales/fr.ts` + `src/helpers/readText.ts`, stores (`studentStore`, `subjectSummaryStore`, `subjectGamesStore`, `updateStore`), `src/api/`, `src/types/`, router with a student guard, Vuetify theme in `src/main.ts`.
- Backend: `src-tauri/src/students/` and `stats/` (one file per command, DTOs in their own files), `storage/`, `db.rs`, `state.rs`, `error.rs`, forge-generated layers. `lib.rs` has a forge block between `// sqlite-forge:begin` and `// sqlite-forge:end`: never edit inside it. Commands: `get_subject_summaries(studentId)`, `get_subject_games(matiere, studentId)`, students list/create/update/delete.
- Table `parametre` (forge): common columns + `enfant_id` INTEGER NOT NULL, `cle` TEXT NOT NULL, `valeur` TEXT NOT NULL, unique index on (enfant_id, cle) for active rows. No schema change is planned: db-agent is NOT needed (if a database need appears: `NEEDS_INPUT: DB-NEED: ...`).
- Pages `/credits` has no page (C14). 
- Known defect (user report): on large screens the « Nouvel élève » card on `/eleves` is not centered with its text. Probable related cause: `.students-view { max-width: 1000px }` (similar caps exist on HomeView and probably SubjectView), so big monitors show a narrow strip.

## Need
C3: a parent/teacher settings page following the mock, per student. C23: every screen responsive from small to large windows. C24: one shared function for the enfant row to StudentDto mapping.

## Objective (testable)
### Part A, C23 responsive pass and centering fix (ui-agent, independent, may run first)
- Review every screen (start, subject, students, new student, settings) at small widths (about 360 px), tablet widths and large widths (1920 px and more). Large: the content container widens (no 1000 px strip) and card grids gain columns; small: one column, large touch targets, no horizontal scroll. Use Vuetify breakpoints and shared layout constants, no magic numbers scattered, no hex colors in `.vue`.
- Fix: the « Nouvel élève » card content (the + icon and its text) is centered, vertically and horizontally, on every screen size.
- The app cannot be run by the agents: say plainly that the visual result is not verified.
### Part B, backend settings (bck-agent)
- New module `src-tauri/src/settings/` in the layout of `students/` (one file per command, DTOs in their own files): `get_student_settings(studentId)`, `save_student_settings(studentId, settings)` (all keys upserted in ONE transaction), `reset_student_settings(studentId)` (real DELETE of that student's `parametre` rows: defaults apply again). Unknown student id: explicit error.
- Storage: one `parametre` row per setting (`cle`, `valeur` as text), keys named by domain, for example `n.niveau1` to `n.niveau5`, `cartes.mode`, `lettres.utilisees`, `lettres.ecriture`, `mots.niveau1` to `mots.niveau5`, `jeux.<jeu.code>` (enabled flag), `aide.lecture`, `aide.toucher`, `aide.points`, `aide.indice`, `aide.chrono`, `anglais.themes`, `mots.listes`.
- A missing row means the default value. All defaults live in ONE Rust file (named constants, no magic values): N levels 10, 20, 50, 100, 1000; « Mets en ordre » cards mode « Toutes les cartes de 1 à N (jusqu’à 10) »; letters « Tout l’alphabet (A à Z) »; case « Majuscules (A B C) »; words per level 3, 4, 5, 6, 8; all 26 games enabled; aides: read aloud ON, tap to place ON, dots to count ON, hint after 2 errors OFF, stopwatch OFF (decision: stopwatch off by default); English themes ON: animals, school, home, tools, colors, numbers; OFF: food, body, clothes, family; word lists: the year lists from 1re to the student's `annee_etude` (see below).
- Server-side validation (and the same on the client, in a helper): N values are integers from 1 to 1000; words per level are integers within named bounds (assumed 2 to 10, report the bounds you chose in `results/`); select values must be one of the allowed options; game codes must exist in `jeu`; theme names must be among the 10 known; unknown keys rejected. List the assumed bounds in the result so the philosopher can confirm them with the user.
- Game filter (second bck task): `get_subject_games` returns only the games enabled for that student (an absent `jeux.<code>` row means enabled), and `get_subject_summaries` counts only enabled games (game_count and finished count). No game disabled at all: unchanged behaviour. Keep the game order of the mocks.
- Contract (command names, arguments, responses, errors) written before UI wiring.
### Part C, settings screen (ui-agent), following mock 0
- Header like the mocks: logo tile "L" with the two-colour LouMath name (see the start mock), « Crédits et licences » drawn but NOT wired and with no route (page is C14, a deferred step: do not report it as a gap), « Retour aux jeux » to `/`. Title block « ESPACE PARENTS » / « Paramètres » with the sentence « Chaque niveau compte 10 exercices. Il faut en réussir 7 pour passer au niveau suivant. » and the buttons « Valeurs par défaut » and « Enregistrer ».
- At the top, a student selector « Réglages de : [Léa ▾] » (settings are per student). It starts on the active student, or the first student if none is active. No student exists: a friendly message pointing to the « Élèves » section.
- Five white rounded cards as in the mock: (1) « Nombres : valeur de N par niveau » (5 numeric inputs, and the select « Nombre de cartes à ranger (jeu « Mets en ordre »)»); (2) « Lettres et mots » (selects « Lettres utilisées » and « Écriture des lettres », and « Mots à ranger par niveau (ordre alphabétique) » 5 numeric inputs); (3) « Jeux proposés à l’enfant » (26 checkboxes labelled « Matière · Nom » using `jeu.nom` from the database, in mock order); (4) « Aide et confort » (5 switches with their sublines, texts as in the mock); (5) « Anglais : thèmes de vocabulaire » (10 checkboxes, count line « 6 thème(s) choisi(s). »).
- Select options (user-approved proposal): « Lettres utilisées »: « Tout l’alphabet (A à Z) », « A à F », « A à M ». « Écriture des lettres »: « Majuscules (A B C) », « Minuscules (a b c) », « Majuscules et minuscules mêlées ». « Cartes à ranger »: « Toutes les cartes de 1 à N (jusqu’à 10) », « Selon le niveau (5, 6, 7, 8, 10 cartes) ».
- Word lists (added by user request, not in the mock): a button « Listes de mots » with the count chosen opens a prompt card (dialog) with a checkbox per list, scrollable if there are many. For now the lists are the 6 year lists (« Liste de la 1re année » to « Liste de la 6e année »); the default selection is the years from 1 up to the student's `annee_etude`. IMPORTANT: no word data is added in this run, the Ministry list content and its licence are not verified (C7, "if unsure about a licence, stop and ask").
- School year: already required at registration and editable in the existing « Modifier » dialog of the « Élèves » section; it is the default for the word lists. Do not duplicate the year control; show « Année d’étude : 3e » read-only next to the selector. If the year changes, a student without a saved `mots.listes` follows the new default.
- Buttons: « Enregistrer » saves all settings of the selected student (disabled while nothing changed or while invalid, with friendly messages); « Valeurs par défaut » puts the default values in the form WITHOUT saving until « Enregistrer ». Loading, empty and error states. Responsive per Part A. Large touch-friendly targets (Part A).
- The existing sections « Élèves » and « Mises à jour » stay on the page, each moved into its own component first, because `SettingsView.vue` is at 168 of 175 lines. Keep every file under 175 lines.
- After a settings save or a student change, the subject and start screens reflect the game filter (reload on entering them).
### Part D, C24 cleanup (bck-agent, small)
- One shared function maps an `enfant` row to `StudentDto`; `list_students.rs` and `student_queries.rs` both use it. No behaviour change.

Acceptance checks (a check counts only if its output was seen):
- `cargo check` and `cargo clippy` in `src-tauri/` pass (no new warning in hand-written files); `npm run build` passes; the architect re-runs these itself at the end and shows the output.
- Grep: no French sentence typed in `.vue` or `.ts` outside `src/locales/fr.ts` (accented letters and common words); no hex color in `.vue`; `invoke` only in `src/api/`; the screens never call the generated `parametre_*` or `enfant_*` commands.
- The save command runs in one transaction (show the code lines); the game filter is in the SQL or the Rust code (show it).
- `node scripts/check-rules.mjs` does not exist; say so.
- Not testable without running the app (list under "Not verified"): the real flow, the visual match of the settings page with mock 0 and of every screen at small and large widths, the word-list dialog, the game filter on screen.

## Decisions already made by the user (do not ask again)
- Settings are per student, with a selector. Game filter applied now. Word lists added with a button and a prompt card. Year: obligatory at registration, default for the configuration, changed by the parent in the existing edit dialog. The responsive rule is standing (CLAUDE.md).
- « Recommencer à zéro » is NOT added (not in the mock, not requested).
- Anything deferred by a decision (« Crédits et licences » page is C14; the games consuming the settings are C4+) is never reported as a gap against the mocks.
- Not building, ideas needing the user's confirmation first: protecting the whole settings page with the parent check, avatars, saving the last student.

## Constraints (philosophy and CLAUDE.md)
- Order: Part B contract first, then backend, then UI. Part A and Part D are independent. Workers never run `forge`.
- Parallel tasks and `src/locales/fr.ts`: parallel edits of this file left duplicate and unused keys in the last run. Give each parallel task its own key prefix and say who owns shared keys, or serialize tasks that edit `fr.ts`. Clean up every unused key.
- Layers UI -> API client -> API -> domain -> data; one role per file and per folder; if a file matches no folder, stop and ask (NEEDS_INPUT); no new folder without the user's approval.
- Names say the context and the use, no abbreviations. No magic values, no dead or commented-out code; remove what becomes unused and list it under `removed`. Explicit error handling, no silent catch. Validate on client and server. All texts through `readText` and `fr.ts`, in French (Québec); failing must be fun: no punishing wording.
- Do not edit `client-context.md`, `CLAUDE.md`, `app-informations.md`, the finished `.ai-tmp/` runs, or forge-generated files.
- Say plainly every rule that could not be respected and everything not verified in `review.md`.
