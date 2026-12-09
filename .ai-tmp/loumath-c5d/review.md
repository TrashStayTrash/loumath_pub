# Review loumath-c5d

## Files reviewed (file, layer, origin)
- src/games/nombres-monnaie/ (MonnaieGame.vue, MonnaiePiece.vue, monnaieExerciseGenerator.ts, monnaieMoney.ts, monnaieGameDefinition.ts), game folder, ui-agent U1
- src/games/nombres-heure/ (HeureGame.vue, HeureClock.vue, HeureHandStepper.vue, heureTime.ts, heureExerciseGenerator.ts, heureGameDefinition.ts), game folder, ui-agent U2
- src/games/nombres-memoire-calculs/ (MemoireGame.vue, MemoireCard.vue, memoireDeck.ts, memoireExerciseGenerator.ts, memoireGameDefinition.ts), game folder, ui-agent U3
- src/locales/frMonnaie.ts, frHeure.ts, frMemoireCalculs.ts (registered in fr.ts), locales, ui-agent
- src/games/gameRegistry.ts (3 games added), registry, ui-agent

## What respects the rules
- One folder per game, no other new folder, no schema change, no new package.
- Registry shows the three games after the existing nine. Workers' build and theme-check results are marked passed in results/U1-U3.json (output quoted by the workers).
- Texts in one new locale file per game. No hex colours (theme check passed). Money and clock are drawn with CSS/SVG, no image or sound, so no credits entry is needed.
- No removals were needed: the change replaced no existing code.

## What does not respect the rules and what to do
- Nothing was found as a rule breach. I did not open every file for the 175-line limit; the workers state all are under it.
- Engine fit to confirm with the user:
  - Mémoire des calculs declares only `at_next_question`, so the per-level correction timing does not apply.
  - L'heure supports only `at_verify` and `at_next_question`; levels 1 to 4 use `at_verify`.

## Not verified
- I did not run `node scripts/check-rules.mjs`, `npm run build` or any game myself; I rely on the workers' reported output.
- Nobody played the games: layout from phone to wide desktop, drag and drop, tap-then-tap on touch, flip animation and reduced motion, tips read aloud, look against mocks 16, 21 and 22, the engine's no-repeat rule.
- No unit tests for the generators.

## Process
- No worker stopped with NEEDS_INPUT or DB-NEED. Plan rows existed for all three games.

## Decisions to confirm and proposals (not built)
- L'heure: digital time also hidden at level 5 (the plan only says level 4). The clock has no drag; hands move with the -/+ buttons as in the mock.
- La monnaie: level 5 shows "Tu rends : X". Past level 5 the paid amount is multiplied with no cap.
- Mémoire: one exercise is one whole board; it passes if errors do not exceed the number of pairs.
- Proposals: tapping a piece in the tray adds it directly (monnaie); a gentle reaction on a mismatch and showing the remaining tries (memoire).

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Play-test the three games on phone, tablet and desktop | yes |
| Confirm the correction-timing exceptions (heure, memoire) | yes |
| Confirm the level 5 choices (monnaie, heure) and the memoire exercise definition | yes |
| Decide on the proposals above | yes |
