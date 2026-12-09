# Review loumath-c14 (credits page, first step of C17)

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src/data/credits/creditTypes.ts, creditEntries.ts, libraryCreditEntries.ts | data (new folder approved by user) | T1 |
| src/data/README.md | doc | T1 |
| src/views/CreditsView.vue | views | T2, T3 |
| src/components/CreditsHeader.vue, CreditsSection.vue, CreditsEntryRow.vue | components | T2, T3 |
| src/locales/frCredits.ts, fr.ts (one spread line) | locales | T2, T3 |
| src/router/index.ts (/credits), src/components/SettingsHeader.vue (button to /credits) | router, components | T2 |
| CREDITS.md | root doc | T4 (manual copy of the registry) |
| scripts/check-credits.mjs | scripts | T4 |

## What respects the rules
- One registry feeds the page and CREDITS.md. Texts come from frCredits.ts. The view, components and locale files respect their layer roles.
- The Grep for replaced names (placeholderSections, sourceUrl, credits.loading/error/retry/status.planned/used, old section keys) found nothing left. Every remaining credits.* key is used.
- The ministry word list is recorded as `exception`, not open.
- No new package. T2 and T3 ran `npm run build` and `check-theme-colors.mjs` and passed, with output seen. T4 ran check-credits: 0 failures, 1 warning (the ministry list).

## What does not respect the rules / to do
- Three libraries (@mdi/font, @tauri-apps/api, echarts) are Apache-2.0, which is not on the CLAUDE.md list (CC0, CC BY, CC BY-SA, MIT). They are marked `open`. The user must confirm that this is acceptable.
- Items marked "à vérifier" (the user must supply them): Nunito author and source, device voice licence, system emoji licence, app icons origin (src-tauri/icons), authors of Tauri API, plugin-opener and ECharts. The Tauri and plugin source links are guesses to confirm.
- The word-list path points to src/games/mots-ordre-alphabetique/mots1.ts to mots6.ts. Update it when the loumath-c7 run moves the files to src/data/words/.
- CREDITS.md is a manual copy and can drift from the registry. A script could generate it later.

## Not verified
- Nobody viewed the page at any width. Layout, the 4-column grid from 960px and the Settings button were not seen.
- The SettingsHeader credits button is hidden below 600px (existing behaviour), so on phones the page is not reachable from there.
- Final `npm run build` after T4 was not rerun by me. T3's build passed. T4 did not run build or the theme check (it touched no UI).
- T1 reported a vue-tsc check with no errors, which was not clearly confirmed.
- I did not run the scripts myself and did not verify the licences against the packages myself.

## Process
- No DB-NEED and no planning miss. Workers did not stop mid-task for foreseen needs. The first handback I sent was premature, because I sent it before the tasks finished. This is the final report.

## What C17 still lacks
- The check covers only the files in src/assets/fonts, assets/images and assets/audio. It does not cover src-tauri/icons or public/.
- It is not wired into build or CI.
- A registry entry with a folder path is not matched.
- The licence is a free string, not a fixed list of allowed values.
- src/data/words/ is not covered.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Confirm Apache-2.0 libraries are acceptable | yes |
| Supply the "à vérifier" items (Nunito, voice, emojis, icons, authors) | yes |
| Request authorisation for the ministry list before any distribution | yes |
| View the page at phone, tablet and desktop widths | yes |
| Update the word-list path after loumath-c7 | no |
| Proposal (not done): generate CREDITS.md from the registry and wire check-credits into the build | yes |
