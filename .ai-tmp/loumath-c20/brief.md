# Brief C20 + C22: no hard-coded interface text, explicit error for a missing game text

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Work folder for this run: `.ai-tmp/loumath-c20/` (same pattern as loumath-c8). Tasks named K1..

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md` (items C20, C22 and the decisions about texts: "Textes de l'interface dans un fichier de textes français (src/locales/fr.ts)", "Les textes sont répartis par domaine dans plusieurs fichiers de src/locales/, chacun sous 175 lignes", "les noms de jeux viennent seulement de la base (jeu.nom)"), `src/helpers/readText.ts`, `src/locales/`.

## Inventory
- Texts: `src/locales/fr.ts` plus domain files (frHome, frStudents, frSettings, frUpdate, frCredits, frAnglais*...). `readText(key, values)` in `src/helpers/readText.ts` reads them; `readSubjectText`, `readYearLabel` too.
- C22 target: `readGameDescription(gameCode)` in `src/helpers/readText.ts` returns an empty string when the code has no text (`key in fr ? fr[key] : ""`). Other silent fallbacks to check: any `?? ""` / `|| ""` that hides a missing text (not those that handle optional data like a first name).
- C20 target: first quick scan found visible text still written in screen code in at least: `src/components/ArithmeticGame.vue`, `CreditsHeader.vue`, `NumericAnswerInput.vue`, `SettingsHeader.vue`, `SettingsStudentsSection.vue` (2), `src/games/nombres-heure/HeureGame.vue`. The scan only saw text between tags: also check attributes (`label`, `placeholder`, `title`, `aria-label`, `alt`), strings in script blocks (messages, button labels, error messages shown to the user) and in `.ts` files under `src/` (stores, helpers, game generators and mistake tips) that end up on screen or are read aloud.
- Not hard-coded text (leave as is): the English words of the English games and the theme chips, game names from the database (`jeu.nom`), credit entries data (`src/data/credits/` is data), word/sentence/letter data under `src/data/` (content, not interface text), numbers and symbols (+, −, =, ?), CSS content.

## Need
- C20: no user-facing text written in screen code: titles, descriptions, messages, buttons, aria labels and alt texts come from `src/locales/` through `readText`. Keep each locale file under 175 lines (split by domain in the existing folder, no new folder). One owner per key: no key created twice, reuse an existing key when the text is the same.
- C22: a game code without a description text must raise an explicit error (clear message naming the game code), not return an empty string. Check every caller (settings page, subject screens, ...) so that an error is visible during development and the app does not silently show nothing; decide with the callers how the error surfaces (throw in the helper; the callers must not catch and hide it). Check that every game code in the registry (`src/games/gameRegistry.ts`) and in the database seed (`src-tauri/src/storage/seed_games.rs`) has its `game.<code>` text today, and report any missing one with the list; do not add a missing description without telling the user (the text of a description is content: propose it in the result, as NEEDS_INPUT if more than 3).
- Also (reference file, user confirmed): `app-informations.md` line 203 (cell "Mini-dictée / Niveau 5") currently says "Mots longs avec accents"; replace that cell text by "Mots longs (7 à 12 lettres) ou avec accent" and change nothing else in that file. Report the edit.

## Objective and acceptance (a check counts only if its output was seen)
- A search of the screen code (templates, attributes and scripts under `src/components`, `src/views`, `src/games`, `src/stores`, `src/helpers`) shows no user-facing French text left outside `src/locales/` and the data folders listed above; list in the result the remaining literal strings and why each is not interface text.
- `readGameDescription` throws for an unknown code; the Grep shows no other silent empty-string fallback that hides a missing text.
- `npm run build`, `node scripts/check-credits.mjs`, `node scripts/check-theme-colors.mjs` run and outputs seen. `scripts/check-rules.mjs` does not exist: say so, do not claim it ran.
- Append to `.ai-tmp/loumath-c20/review.md`: files touched, keys added, anything not respected, and "Not verified" (the real app: every changed screen looks and reads the same as before; the error path).

## Constraints
- Philosophy layers, one role per file, short files, no dead code, no abbreviated names; remove code the change makes unused.
- Texts are French (Québec); keep the exact wording of existing visible texts unless it is clearly wrong; do not rewrite or translate on your own.
- No new package, no new folder (locale files go in the existing `src/locales/`). A new locale file is allowed only to keep files under 175 lines and must be registered like the existing ones.
- Existing files may be changed only to move a text out or to wire the key; report every existing file touched. Do not change behaviour, layout or colours.
- Do not implement ideas of your own: list them as ideas (for example an automatic check script that fails on hard-coded text is an idea, not part of this task).
- Never commit `client-context.md`, keys or `.env`.
