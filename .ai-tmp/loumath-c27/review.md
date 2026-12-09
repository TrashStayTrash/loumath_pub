# Review C27 (S1)

## Files reviewed
- scripts/check-texts.mjs (116 lines, scripts folder, created by S1): scanner, optional root argument, default `src`.
- scripts/checkTextsAllowList.mjs (30 lines, scripts folder, created by S1): allow-list, one reason per entry.

## What respects the rules
- Both files under 175 lines, no dependency, no new folder, no app code changed, not wired into the build.
- Unreadable file stops the script with a message (exit 2); no silent catch.
- Ignored: locales/ and data/ folders, letterTiles.ts, keyboardLayout.ts, wordPool.ts, brand spans Lou/Math/L, developer-only throw new Error, imports, console logs, technical tokens (CSS classes, keys, paths).
- Reported by the worker (checks passed): current code gives `OK: no hard-coded interface text`, exit 0; fixture outside src (deleted) gave 3 findings, exit 1 (template text, plain label attribute, script sentence), key string not flagged; npm run build, check-credits (1 known warning) and check-theme-colors pass.

## What does not respect the rules
- Nothing found. The worker also wrote a review.md; this file replaces it.
- No real hard-coded text found in current code.

## Not covered
- Texts built by concatenation, single lowercase words without accent or space, `:label="'...'"` bindings, `.rs` files, folders other than the five listed.

## Not verified
- I did not re-run the commands myself; the outputs above are from the worker's report. Other OS and CRLF-heavy files untested.

## Process
- No worker stop other than the final report; no DB-NEED.

## Summary of actions
- Add one line to CLAUDE.md (needs confirmation): "Check interface texts: `node scripts/check-texts.mjs` (fails if French text is hard-coded outside src/locales/)."
- Ideas not built (need confirmation): wire into the build, pre-commit hook.
