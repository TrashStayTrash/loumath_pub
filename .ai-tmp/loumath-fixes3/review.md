# Review loumath-fixes3

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src/games/nombres-suites/SuitesGame.vue (153 lines) | games (frontend) | T1 |
| src/games/nombres-memoire-calculs/MemoireGame.vue (146) | games | T2 |
| src/locales/frMemoireCalculs.ts | locales | T2 (new) |
| src/components/CrownBadge.vue | components | T3 |
| src/components/CrownCelebration.vue (57) | components | T4 (new) |
| src/components/GameBilan.vue (61) | components | T4 |
| src/views/GameView.vue | views | T4 |
| src/locales/frGames.ts (67) | locales | T4 |

## What respects the rules
- All files are under 175 lines, no new folder or package, texts come from src/locales/.
- Grep found no leftover `freeCards` in SuitesGame or `text-color` in CrownBadge.
- `node scripts/check-theme-colors.mjs` and `npm run build` were passed with output seen by the workers (T1 to T4).
- T2 reuses the existing engine path (wrong answer, then final_wrong) and adds no new path.
- T4 shows the celebration only from the finish response of the current series (`passed && termine`), so reopening a finished game shows none.

## What does not respect the rules and what to do
- T2: Recommencer turns the same cards back (no reshuffle). A win after a restart counts as passed. Confirm that this is wanted.
- T2: "Exercice suivant" relies on the engine returning `final_wrong`. If this game gets a retry mode later, it needs its own path.
- T2: the worker did not read app-informations.md or the mocks.

## Not verified
- None of the four tasks was played: the Suites fix (the cause was found by reading, not reproduced), the Mémoire message and buttons, the CrownBadge layout on four screens and on phone width, the celebration animation, and reduced motion.
- `node scripts/check-rules.mjs`: not run. The file does not exist in `scripts/` (only check-theme-colors.mjs). The 175-line limit was checked by the workers' line counts only.

Manual checks:
- A: grab one card and move it. The other cards must stay still.
- B: reach the maximum of errors and use both buttons. Check that the bilan has 10 rows.
- C: look at the crown number on the game card, the subject header, the game frame and the game frame header.
- D: finish level 5 with 7 or more correct and watch the bilan. Then check a failed level 5, and reopening a finished game.

## Process
- No worker stopped (no DB-NEED, no NEEDS_INPUT). No planning miss.
- No schema change was needed, so there was no db task.

## Proposals (not done)
- AvantApresGame.vue (line 28 and 97) and PairImpairGame.vue (lines 26 and 90) loop over `freeCards`, the pattern T1 identified as the Suites cause. If the same symptom shows there, apply the same fix. T1 reported Mets en ordre and Plus petit ou plus grand as working models, but not these two.
- Add scripts/check-rules.mjs, or remove its mention from the instructions.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Play-test A to D | yes (the user) |
| Decide whether a win after Recommencer counts as passed | yes |
| Check AvantApres and PairImpair for the reflow symptom | yes |
