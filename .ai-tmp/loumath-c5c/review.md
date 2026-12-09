# Review loumath-c5c

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src/games/nombres-droite-numerique/ (DroiteNumeriqueGame.vue, NumberLineTrack.vue, numberLinePlan.ts, droiteNumeriqueExerciseGenerator.ts, droiteNumeriqueMistake.ts, droiteNumeriqueGameDefinition.ts) | games | G1 |
| src/games/nombres-suites/ (SuitesGame.vue, SequenceBoard.vue, suitesExerciseGenerator.ts, suitesPlan.ts, suitesGameDefinition.ts) | games | G2 |
| src/locales/frDroiteNumerique.ts, frSuites.ts, fr.ts | locales | G1, G2 |
| src/games/gameRegistry.ts | games | G1, G2 |

## What respects the rules
- Both games are registered in gameRegistry.ts (seen by Grep) and their texts are registered in fr.ts (seen).
- One folder per game, with one role per file. No new package or folder.
- Theme check ("OK: every colour used is defined") and `npm run build` both passed, as the workers reported. I did not re-run them.
- The workers report all files under 175 lines. I could not confirm this myself, because my line-count Grep returned nothing.
- Both games take difficulty from the crown rule context (effectiveLevel, extraSteps). Suites also uses numberValue and fails with an explicit error if no jump fits under N.
- Neither game has an unbounded loop or a layout that grows with N. Droite has 11 to 21 positions at any N. Suites always shows 5 or 6 tiles.
- Each exercise has a French explanation. Droite uses an `explainMistake` hook (too far left or right), which depends on the wrong answer. Suites has no hook, since its explanation does not.
- No dead code was found in the registry or fr.ts, and the workers listed nothing removed because nothing was replaced.

## What does not respect the rules and what to do
- Nothing found.
- Droite numérique ignores numberValue. Level 5 is fixed at 0 to 100 by the plan, and the range is scaled by (1 + extraSteps) past level 5. This follows the plan, but confirm that it is the intended crown behaviour.

## Not verified
- Nobody played either game. These were not checked: mouse drag and drop, tap-then-tap, phone and wide-desktop layout, reduced motion, the spoken tip, and the engine never giving the same exercise twice in a row.
- Suites: wrong-card handling with two gaps in each_gesture mode. givenAnswer may contain "null" for an empty slot, the same pattern as AvantApres.
- `scripts/check-rules.mjs` does not exist, so it was not run. `cargo check` was not needed, since there is no backend change.
- The 175-line limit is not confirmed by me (see above).

## Process
- No worker stopped on a DB-NEED or a question. The plan needed no schema change, and none was made.

## Judgement calls to confirm
- Suites level 4 uses 1 gap and level 5 uses 2 gaps. The plan row does not say.
- The hint "Indice : on avance de X." shows only at effectiveLevel 1.
- The mock's "Erreur montrée tout de suite" chip was not built, because it is engine chrome.
- No new ideas were added.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Play both games at levels 1 to 5 on desktop and on a touch device | yes |
| Confirm the Suites gap counts at levels 4 and 5 | yes |
| Confirm that Droite should ignore numberValue | yes |
