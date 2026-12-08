# Brief: C3 follow-up (cleanup and fixes from the C3 review)

Project: loumath. Project root: `C:/Users/naqui/OneDrive/Bureau/Lou/loumath` (use absolute paths). Work folder for THIS run: `.ai-tmp/loumath-c3b/`. The folders `.ai-tmp/loumath/`, `loumath-c19/`, `loumath-c2/` and `loumath-c3/` hold finished runs: read `.ai-tmp/loumath-c3/review.md` and `brief.md` first (it lists every file concerned), never edit those folders.

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md` (C3, C20, C23 and decisions), `app-informations.md`, `.ai-tmp/loumath-c3/review.md`.

## Need
Fix what the C3 review found, with the user's decisions below. No new feature.

## Objective (testable)
1. Split `src/locales/fr.ts` (207 lines, limit 175) by domain INSIDE `src/locales/` (no new folder): for example `fr.ts` keeps the shared texts and other files hold settings, students, games and updates. Every file at most 175 lines. `TextKey` and `readText` keep working with typed keys across files (a missing key stays a compile error). No text changes, no duplicate keys, no unused keys.
2. Defaults without duplication: add a read-only backend command `get_default_student_settings(studentId)` in `src-tauri/src/settings/` (one file per command, DTO apart) that returns the default settings for that student, using the single Rust defaults file (the word-list default depends on the student's `annee_etude`). Remove the client copy `src/helpers/settingsDefaults.ts`; the settings form gets its defaults from the command. « Valeurs par défaut » still fills the form WITHOUT saving until « Enregistrer ». Register the command outside the forge block of `lib.rs`; contract (name, arguments, response, errors) written before the UI wiring.
3. `reset_student_settings` is used by no screen: remove it (Rust file, `mod.rs` entry, `lib.rs` registration, TypeScript api function, any type) and list it under `removed`. (The user was told earlier that it stays and is used; it is not needed once the defaults command exists. Mention this plainly in review.md.)
4. Shared layout values: the `clamp()` sizes and breakpoints written in each view move to one shared place (CSS custom properties in one global stylesheet or in an existing global location). If no existing folder or file fits, answer `NEEDS_INPUT` (no new folder without the user's approval).
5. `SettingsStudentsSection.vue` must receive its data through props and events: move the `studentStore` access to `SettingsView.vue` (or the parent that already owns the stores).
6. Unchanged on purpose (user decisions): `crown_total` in `get_subject_summaries` keeps counting ALL crowns of the subject, including crowns of disabled games. Bounds confirmed: N 1 to 1000, words per level 2 to 10 (named constants); empty English-theme or word-list selections stay allowed.

Acceptance checks (a check counts only if its output was seen):
- `cargo check`, `cargo clippy` and `npm run build` pass. The architect has no shell: each worker must put the real command output lines (last lines) in `results/<id>.json` notes, and say if it could not run one.
- Grep outputs: no French sentence in `.vue` or `.ts` outside `src/locales/`; no hex color in `.vue`; `invoke` only in `src/api/`; no remaining use of `settingsDefaults`, `reset_student_settings` or a removed key (show the empty result); all touched hand-written files at most 175 lines (show line counts).
- `node scripts/check-rules.mjs` does not exist; say so.
- Not testable without running the app (list under "Not verified"): the defaults button on screen, the responsive layout after extracting the shared values, the settings page visually.

## Decisions already made by the user (do not ask again)
- fr.ts split by domain inside `src/locales/`; defaults through a backend command; crown total keeps counting disabled games; bounds confirmed.
- Anything deferred by a decision is never reported as a gap against the mocks.
- Not building (ideas needing the user's confirmation): a warning when a school-year change reloads the settings form and drops unsaved edits; protecting the settings page with the parent check.

## Constraints (philosophy and CLAUDE.md)
- Order: contract and backend first (defaults command, then removal of reset), then UI tasks. Tasks that edit the same file (for example `SettingsView.vue`, anything in `src/locales/`) run one after the other, never in parallel.
- Layers UI -> API client -> API -> domain -> data; one role per file and per folder; no new folder without the user's approval. Workers never run `forge`.
- Names say the context and the use, no abbreviations. No magic values, no dead or commented-out code; list everything removed. Explicit error handling, no silent catch. All texts through `readText`, in French (Québec).
- Do not edit `client-context.md`, `CLAUDE.md`, `app-informations.md`, finished `.ai-tmp/` runs, or forge-generated files. `lib.rs`: never edit inside the forge block.
- Say plainly every rule that could not be respected and everything not verified in `review.md`.
