# Brief loumath-c14b: add Apache-2.0 to the open licences, and complete the "à vérifier" credits

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `.ai-tmp/loumath-c14/review.md`, `src/data/credits/` (the registry), `CREDITS.md`, `scripts/check-credits.mjs`, `src/locales/frCredits.ts`. Sub-agents do not inherit context: give these paths to every worker. Files under 175 lines; colours only from the theme; run `npm run build`, `node scripts/check-theme-colors.mjs` and `node scripts/check-credits.mjs` after changes and show every output; no new package or folder. Do not touch `src/games/`, `src/stores/` or `src/data/words/` (another run, loumath-c7, works there).

## Task A: the user adds Apache-2.0 to the allowed open licences (explicit user decision, 2026-12-08)
- In `CLAUDE.md`, section "Open content only (mandatory)": the allowed list "CC0, CC BY, CC BY-SA, MIT" becomes "CC0, CC BY, CC BY-SA, MIT, Apache-2.0" (both places where the list appears; keep the rest of the text unchanged). The user explicitly asked for this edit.
- Update `scripts/check-credits.mjs` so Apache-2.0 is an accepted open licence, and the registry entries for `@mdi/font`, `@tauri-apps/api` and `echarts` stay "open". Rerun the check and show the output.
- Do not edit `client-context.md` (the philosopher records the decision through the script).

## Task B: complete the credits marked "à vérifier" without inventing anything
Entries to complete: author and source of the Nunito font, the device voice, system emojis, the application icons (Tauri default icons? check `src-tauri/icons` and `tauri.conf.json`), and the authors of libraries left empty. Rules:
- Read primary sources only: the font licence files already in the project (`src/assets/fonts`), the `package.json` / `LICENSE` of each package in `node_modules` if present, `src-tauri/Cargo.toml` and the package pages (use WebFetch on the official repositories: Google Fonts / the Nunito repository for the author and licence, tauri.app for the default icons). Quote what you read in the entry's note field (author, licence, link, date read).
- The device voice and system emojis are provided by the operating system / browser engine at run time: record them as "fournis par le système, aucun fichier dans l'application" with no author; do not name a vendor unless a source says it.
- The application icons: if they are the default Tauri template icons, say so and give the licence of that template read from the Tauri repository (Apache-2.0 / MIT); if they are custom, say "créées pour le projet" only if a source in the project says so, otherwise leave "à vérifier" and list it for the user.
- Anything still unreadable stays "à vérifier" and is listed in review.md. Never guess an author or licence; if a licence is outside the allowed list (CC0, CC BY, CC BY-SA, MIT, Apache-2.0, plus SIL OFL for fonts), mark status "exception" and stop with NEEDS_INPUT.
- Update `src/data/credits/` entries, `CREDITS.md` (manual copy, same content), keep the page working; check output of `scripts/check-credits.mjs` shown.

Finish with review.md listing what was completed, what is still "à vérifier", and what was not viewed.
