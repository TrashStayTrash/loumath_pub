# Brief: C1 (start screen and game choice by subject)

Project: loumath. Project root: `C:/Users/naqui/OneDrive/Bureau/Lou/loumath` (use absolute paths). Work folder: `.ai-tmp/loumath/`.

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md`, `app-informations.md`, and the mocks listed below in `src/mocks/` (PNG images, open them with Read). The mocks are the visual reference: the UI must respect them.

## Inventory
- Tauri 2 + Vue 3 + TypeScript + Vite. Dependencies already present: pinia, vuetify, @mdi/font, echarts, vue-echarts. `rusqlite` (bundled), `serde`, `serde_json`, `thiserror` are already in `src-tauri/Cargo.toml`.
- `src/App.vue` is still the Tauri template (greet demo). `src/main.ts`, `src/api/update.ts`, `src/types/update.ts` exist (updater). `src-tauri/src/lib.rs` has only a demo `greet` command plus the updater module (`src-tauri/src/updater/`, one file per command, with `mod.rs`).
- No router, no database code, no fonts, no `scripts/` folder, no `assets/` folder for fonts.
- Mocks for C1: `1. Page de démarrage.png`, `1b. Choisir un jeu de nombres (couronnes).png` (16 games), `1c. Choisir un jeu de lettres.png` (2), `1d. Choisir un jeu de mots.png` (6), `1e. Choisir un jeu d’anglais.png` (2). 26 games in total.
- No game, profile or settings screen exists.

## Need (from client-context.md, item C1; also touches C11 for the tables)
A very simple start screen for a 6-year-old: big targets, little text, then a screen per subject (nombres, lettres, mots, anglais) to choose a game. Each game card shows its name, a short description, the 5 level dots with the current level, the crown count, and the "Jeu terminé !" state. The header shows the subject's total crowns and a settings gear.

## Objective (testable)
1. SQLite database exists locally (app data folder), NOT encrypted, with the 6 tables and the index exactly as written in `app-informations.md` (section "Progression : base SQLite"): enfant, jeu, progression, couronne, reponse, parametre, idx_reponse_serie. Foreign keys enabled. The `jeu` table is seeded with the 26 games, in the order shown by the mocks, id like `nombres.compare`, matiere in (nombres, lettres, mots, anglais), nom as written in the mocks.
2. Tauri commands (contract written first):
   - one command returns, per subject: number of games, number finished, total crowns (start screen cards, e.g. "16 jeux · 2 terminés", crown count).
   - one command takes a subject and returns its games in mock order: id, nom, current level (1 if no `progression` row), finished flag, crown count, plus the subject crown total.
   - Active student for now: the first `enfant` row. If none, return zeros and level 1 everywhere. No fake data, no default student created. Crowns counted with `COUNT(*)` on `couronne` per student and game.
3. Screens built from the mocks: start screen (4 subject cards, gear, "Crédits et licences" link) and one subject screen reused for the 4 subjects (routes per subject). Gear and "Crédits et licences" are drawn and wired to `/parametres` and `/credits`; those pages do not exist (C3, C14), no placeholder screen is built. Clicking a game card does nothing yet (game engine is C4).
4. Loading, empty and error states handled in the UI. All texts in French (Québec).

Acceptance checks (a check counts only if its output was seen):
- `cargo check` and `cargo clippy` pass in `src-tauri/`.
- `npm run build` passes.
- `node scripts/check-rules.mjs` runs if the script exists; otherwise say it does not exist.
- With sqlite3 (or equivalent): the 7 objects exist and `jeu` has 26 rows with the right ids and subjects.
- Visual match against the 5 mocks only if the app was actually run and seen; otherwise list under "Not verified".

## Decisions already made by the user (do not ask again)
- No encryption of the database.
- Add `vue-router` (the only new package allowed). No other package.
- New folder allowed: `src/assets/fonts/` for Fredoka and Nunito (SIL OFL, allowed exception for fonts only), with their OFL licence file, loaded locally (no network). Credits entry will be added in C14.
- Game descriptions (e.g. "Compter des objets") live in a UI catalogue file keyed by game id. The `jeu` schema is NOT changed (only id, matiere, nom).
- C1 before C2: no active student means zeros everywhere. Pages must be testable in that state.

## Constraints (from the philosophy and CLAUDE.md)
- Order: db-agent task first (tables and seed), then bck-agent (commands, contract before UI), then ui-agent. Workers never run `forge` themselves.
- Layers: UI -> API client -> API -> domain -> data. One role per file and per folder; follow the existing updater layout (one Rust file per command, `src/api`, `src/types`). If a new file matches no folder, stop and ask (NEEDS_INPUT).
- Names say the context and the use, no abbreviated variable names. The table and column names from `app-informations.md` are kept as given (French).
- Config and secrets out of code, no magic values. No dead or commented-out code. Remove the code the change makes unused (the Tauri template greet demo in `App.vue` and `lib.rs`, its styles and assets such as unused logos) and list it under `removed` in the results. Explicit error handling, no silent catch. Validate input on client and server.
- Open content only: no non-open image, sound or font. Only OFL fonts Fredoka and Nunito are allowed as the font exception.
- Interaction (for the future games, and C1 already): large touch-friendly targets, little text. Desktop: mouse; touch devices: tap-to-move as an alternative to drag and drop; every draggable item must also work with tap-then-tap. C1 itself has clicks and taps only.
- Law 25: local storage only, minimal data, nothing leaves Canada, no account, no ads. Keep data code ready for a future optional sync but do not build it.
- Failing must be fun: no punishing wording.
- Do not implement ideas on your own. Do not edit `client-context.md`, `CLAUDE.md` or `app-informations.md`.
- Say plainly every rule that could not be respected and everything not verified in `review.md`.
