# Review loumath-pairtip

## Files reviewed
- src/games/nombres-pair-impair/pairImpairMistakeTip.ts (frontend game helper, modified)
- src/games/nombres-pair-impair/pairImpairExerciseGenerator.ts (listNumbers exported, modified)
- src/locales/frPairImpair.ts (mistakeOdd, mistakeEven now full sentences, modified)

## What respects the rules
- Texts come from locale keys; no hard-coded French in code.
- Bilan explanation (`pairImpair.explanation`) unchanged and still used by the generator.
- No unused keys or code left (Grep: mistakeOdd, mistakeEven and listNumbers all used).
- Texts match the brief; the empty list falls back to "aucun" through listNumbers.
- `npm run build` passed (per the worker's result).

## What does not respect the rules
- Nothing found. Small note: the tip code has a second local `listNumbers` in the plus-petit-grand game, which is a separate private function and out of scope.

## Not verified
- `node scripts/check-rules.mjs`: not run, the file does not exist.
- Read-aloud sound checked by reading only; the app was not run.

## Process
- No worker stops other than the final report.

## Summary of actions
- None needed (no confirmation required).
