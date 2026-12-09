# Review loumath-c14b

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| CLAUDE.md | project doc | T1 (user-requested edit) |
| scripts/check-credits.mjs | scripts | T1 |
| src/data/credits/creditEntries.ts | data registry | T2 |
| src/data/credits/libraryCreditEntries.ts | data registry | T2 |
| CREDITS.md | project doc | T2 |

## What respects the rules
- CLAUDE.md line 14 now lists "CC0, CC BY, CC BY-SA, MIT, Apache-2.0". It was the only place the list appears (the brief said two). Apache-2.0 is in openLicencePrefixes (verified with Grep).
- check-credits.mjs output seen (reported by T1 and T2): both fonts OK, 0 échec(s), 1 avertissement (ministry word list, known exception). The script only checks asset files, so library entries are not tested by it.
- Nunito: author "The Nunito Project Authors (Vernon Adams)", source googlefonts/nunito, SIL OFL 1.1, quoted from the repo README and OFL.txt.
- Tauri api, plugin opener and ECharts authors were read in node_modules (package.json, LICENSE, NOTICE) and quoted in the notes.
- Device voice and emojis are recorded as provided by the system, with no author or vendor named.
- client-context.md, src/games, src/stores and src/data/words were not touched. Registry and CREDITS.md match. No dead code: CREDIT_TO_VERIFY is still used.
- Build and theme-colour checks passed (T2 saw the output: build passed with only a chunk-size warning; theme colours OK).

## What does not respect the rules and what to do
- Nothing found.

## Not verified
- Application icons (src-tauri/icons): origin not proven. The file names match the Tauri template and icon.ico is byte-identical to the template, but the PNGs differ from the dev branch. They stay "à vérifier" for author and licence. The user must confirm where the icons came from.
- The icon images were compared by hash only, not viewed.
- Template icons were compared on the dev branch, not at the installed Tauri version.
- The Google Fonts page was not read (the Nunito GitHub repo was used).
- I did not rerun the checks myself. They are T1 and T2 reports, each with output shown.
- The Credits page was not opened visually. The types are unchanged, and the build passed.
- The brief said "both places" for the licence list, but it appears once in CLAUDE.md.

## Process
- No worker stop and no DB-NEED.
- I used general-purpose workers instead of ui-agent, because ui-agent has no node or shell access to run check-credits.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Confirm where the app icons come from (default Tauri or custom), to fill author and licence | yes |
| The philosopher records the Apache-2.0 decision in client-context.md | yes (not edited here) |
