# Brief C27: script de vérification des textes (suite de C20)

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Work folder: `.ai-tmp/loumath-c27/`. Tasks named S1..

Read first: `CLAUDE.md`, `client-context.md` (items C20, C27; decisions about src/locales and scripts/), `scripts/check-theme-colors.mjs` and `scripts/check-credits.mjs` (the style to follow: Node, no dependency, readable output, exit code 1 on failure, one `OK:`/failure line format), `.ai-tmp/loumath-c20/review.md` (what the manual sweep found and which literals are not interface text).

## Need
One script `scripts/check-texts.mjs` (existing folder `scripts/`, approved earlier; no new folder, no new package) that fails when French user-facing text is written in the code of the screens instead of `src/locales/`.

## What it checks
- Files: `.vue` and `.ts` under `src/components`, `src/views`, `src/games`, `src/stores`, `src/helpers`.
- In `.vue` templates: text between tags containing letters, and the attributes `label`, `placeholder`, `title`, `aria-label`, `alt`, `hint`, `text` given as plain strings (not `:label="..."` bindings that call readText).
- In scripts (.vue script blocks and .ts files): string literals that look like French or English sentences shown to the user (contain letters and a space or an accented letter, are not a key of `fr`, not an import path, not a CSS class or color, not a `throw new Error(...)` message for developers).
- Ignored on purpose (list them as named constants/allow-list at the top of the script, one reason per entry): `src/locales/`, `src/data/`, the brand spans "Lou" and "Math", developer-only `throw new Error` messages, single symbols and numbers (+, −, =, ?, digits), the English words and theme chips of the English games (data), accent/letter data files (letterTiles.ts, keyboardLayout.ts, wordPool.ts) as found by the C20 sweep.
- Output: for each finding `path:line: text`, then a final line `OK: no hard-coded interface text` or `N finding(s)`; exit code 0 / 1. Not wired into the build (decision: like check-theme-colors, command `node scripts/check-texts.mjs`).

## Acceptance (a check counts only if its output was seen)
- Run `node scripts/check-texts.mjs` on the current code: show the output. If it reports false positives, refine the rules or the allow-list (with reasons) until the real current code passes with exit 0, WITHOUT changing screen code. If it reports a REAL hard-coded text, list it in the result and do not fix it (report it to the user).
- Prove the script can fail: create a temporary test file OUTSIDE src (e.g. in the scratchpad or `.ai-tmp/loumath-c27/`) or run the script's rules on an inline sample, containing a hard-coded French text in a template and in a script string; show the script reports it. Do not leave test files in `src/` and do not commit fixtures. If the script cannot take a path argument, add an optional path argument for the root to scan (default: the project `src`).
- `npm run build`, `node scripts/check-credits.mjs`, `node scripts/check-theme-colors.mjs` still pass (outputs seen), though no app code changes.
- Short file(s): under 175 lines; if the script grows past that, split into two scripts in `scripts/`... or one script plus a small data file in `scripts/` listing the allow-list. Names say the use, no abbreviations, no dead code.
- Write `.ai-tmp/loumath-c27/review.md`: files created, rules and allow-list with reasons, the outputs seen (pass run and the failing proof), what is not covered (e.g. texts built by concatenation, texts in `.rs` files), and "Not verified".

## Constraints
- Philosophy: one role per file, small functions, explicit error handling (no silent catch: a file that cannot be read stops the script with a clear message), no magic values.
- Existing files untouched except an optional mention of the command in `CLAUDE.md`? NO: do not edit CLAUDE.md; propose the one-line mention in the result instead.
- Do not implement ideas of your own (e.g. wiring into the build, a pre-commit hook): list them as ideas.
- Never commit `client-context.md`, keys or `.env`.
