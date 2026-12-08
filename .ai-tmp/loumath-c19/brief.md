# Brief: C20 (texts out of the code) then C19 (updater with consent) 

Project: loumath. Project root: `C:/Users/naqui/OneDrive/Bureau/Lou/loumath` (use absolute paths). Work folder for THIS run: `.ai-tmp/loumath-c19/` (the folder `.ai-tmp/loumath/` holds the finished C1 run: read it for context, never edit it).

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md` (items C19, C20, decisions), `app-informations.md`, `.ai-tmp/loumath/review.md` (what C1 built), and the mock `src/mocks/0. Paramètres (parents).png` (style reference for the settings page; open with Read).

## Inventory (seen by the philosopher)
- C1 is built: `src/views/HomeView.vue`, `SubjectView.vue`, components (SubjectCard, GameCard, LevelDots, CrownBadge, SubjectHeader), `src/helpers/gameCatalogue.ts`, stores (`subjectSummaryStore`, `subjectGamesStore`), `src/api/`, `src/types/`, `src/router/index.ts`, theme in `src/main.ts`, Vuetify.
- Hardcoded texts today: `HomeView.vue` lines 10-15 (`subjectTexts` map: title, description, badge for nombres/lettres/mots/anglais); `gameCatalogue.ts` (26 game descriptions, plus `name` which duplicates `jeu.nom` from the database, plus `subjectTitles` duplicating the subject titles); every sentence in the templates ("Bonjour ! À quoi veux-tu jouer ?", "Choisis un jeu pour commencer.", "Oups, les jeux ne se sont pas chargés.", "Réessayer", "Aucun jeu pour le moment.", "Paramètres", "Crédits et licences", etc.). Check all other .vue/.ts files too.
- Updater code exists but is NOT connected: Rust `src-tauri/src/updater/` (check_update, download_update, cancel_update_download, install_update, pending_update, update_progress; `mod.rs`), TS `src/api/update.ts` and `src/types/update.ts` (statuses idle, available, downloading, installing, error). `src-tauri/src/lib.rs` does not declare `mod updater`, does not register the commands, does not register `tauri_plugin_updater`. `src-tauri/Cargo.toml` already has `tauri-plugin-updater` (desktop only). `src-tauri/capabilities/default.json` has no updater permission. `tauri.conf.json` already has the updater pubkey, endpoint `https://github.com/TrashStayTrash/loumath_pub/releases/latest/download/latest.json` and `installMode: passive`; verify it, do not change keys.
- `lib.rs` contains a forge-managed block between `// sqlite-forge:begin` and `// sqlite-forge:end`: never edit inside it.
- No `/parametres` page exists (gear in HomeView and SubjectHeader already navigates to `/parametres`). `/credits` has no page and stays without one.

## Need
- C20: no interface text typed inside screen code. 
- C19: the installed app can update itself, with a French card to proceed or postpone, a progress bar, and Law 25 consent before any network contact.

## Objective (testable)
### Part 1, C20 (do first)
1. One typed French text file `src/locales/fr.ts` (NEW FOLDER `src/locales/`, approved by the user) holding every interface text under named keys: subject titles, descriptions and badges; the 26 game descriptions keyed by `jeu.code` (e.g. `nombres.compare`); screen titles, buttons, loading/empty/error messages, aria-labels. One small helper in `src/helpers/` reads a key; a missing key must be a compile error (typed keys), not a silent blank. No new package.
2. Game NAMES come only from the database (`jeu.nom`). Remove `name` and `subjectTitles` duplication from `gameCatalogue.ts`; keep only what the texts file cannot replace, or delete `gameCatalogue.ts` if empty (list it under `removed`).
3. After the change, `grep` for French sentences or titles typed in `.vue` templates and `<script>` blocks must find none (output seen). Visual result unchanged against mocks 1, 1b-1e.

### Part 2, C19 (after Part 1)
Backend (bck-agent):
- Declare `mod updater` in `lib.rs`, register `tauri_plugin_updater` (desktop only, `cfg(not(any(target_os = "android", target_os = "ios")))`), manage the pending-update state, register the 4 commands in `generate_handler!` (outside the forge block). Add the updater permission to `capabilities/default.json` (e.g. `updater:default`); check that event listening for `update-progress` is allowed.
- NO automatic check at startup, anywhere. The network is contacted only when the frontend calls `check_for_update`, which the UI does only after the user's consent.
- Contract (command names, arguments, responses, errors) written before UI wiring.
Frontend (ui-agent):
- A minimal `/parametres` page (route in `src/router/index.ts`, view in `src/views/`) styled like the mock `0. Paramètres (parents).png`, containing ONLY one section « Mises à jour » now (other settings are C3; do not build them). A large back button to the start screen. Do not add `/credits`.
- An update card/section, driven by a store using `src/api/update.ts` (reuse, do not duplicate), with these French texts (all in `fr.ts`; the audience is the parent or teacher, so use « vous »):
  - Consent checkbox label, exactly: « Je suis un parent ou un enseignant. Je comprends que, pour chercher et télécharger la mise à jour, l’adresse IP de cet appareil sera transmise à GitHub, dont les serveurs peuvent se trouver hors du Canada. Aucune donnée sur les élèves n’est envoyée. Je peux dire « Plus tard » sans rien perdre. »
  - Button « Chercher une mise à jour »: disabled until the checkbox is ticked. Consent is NOT stored (nothing written to the database or disk); it must be ticked again each time.
  - No update found: « LouMath est à jour. »
  - Update found (status `available`): « Une nouvelle version de LouMath est prête (version X). » with two large buttons « Mettre à jour » and « Plus tard ». « Plus tard » closes the card and resets the checkbox.
  - Downloading: « Téléchargement en cours… », a progress bar (`v-progress-linear`) with the percentage (indeterminate when `totalBytes` is null) and a button « Annuler ».
  - Installing: « Installation en cours. LouMath va redémarrer. »
  - Error: « Oups, la mise à jour n’a pas fonctionné. L’application garde sa version actuelle. » with « Réessayer » and « Plus tard ».
  - Loading, empty and error states handled; large touch-friendly targets; works with mouse and touch.

Acceptance checks (a check counts only if its output was seen):
- `cargo check` and `cargo clippy` pass in `src-tauri/`; `npm run build` passes.
- The `grep` described in Part 1, item 3.
- `lib.rs` shows the plugin, the module and the 4 commands registered, and nothing calls `check_for_update` at startup (grep output).
- `node scripts/check-rules.mjs`: it does not exist; say so.
- Not testable without a published newer release and a running app: list as "Not verified": the real check, download, progress and restart, and the visual match of the settings page.

## Decisions already made by the user (do not ask again)
- Texts: French text file, no package, new folder `src/locales/` approved.
- Law 25: the update check contacts GitHub; the consent checkbox is mandatory before ANY contact; the check is triggered from the settings page, never at startup.
- A minimal `/parametres` page is built now with the « Mises à jour » section only.
- No new package. No database change (db-agent not needed).
- Consent is not persisted.

## Constraints (philosophy and CLAUDE.md)
- Order: Part 1 (ui-agent) first, then Part 2 backend (bck-agent) with the contract before the UI, then Part 2 UI. Workers never run `forge`.
- Layers UI -> API client -> API -> domain -> data; one role per file and per folder (updater: one Rust file per command, as already done); if a file matches no folder, stop and ask (NEEDS_INPUT).
- Names say the context and the use, no abbreviations. No magic values, no hex colors in `.vue` files (theme only). No dead or commented-out code; remove what becomes unused and list it under `removed`. Explicit error handling, no silent catch. Validate input on both client and server.
- Do not edit `client-context.md`, `CLAUDE.md`, `app-informations.md`, the finished `.ai-tmp/loumath/` folder, or the forge-generated files.
- All user-facing text in French (Québec). Failing must be fun: no punishing wording.
- Do not implement ideas on your own. Say plainly every rule that could not be respected and everything not verified in `review.md`.
