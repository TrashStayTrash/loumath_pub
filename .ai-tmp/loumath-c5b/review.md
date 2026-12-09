# Review loumath-c5b

## Files reviewed (all frontend, tasks G1-G3, origin ui-agent)
- src/games/nombres-avant-apres/ (AvantApresGame.vue, avantApresExerciseGenerator.ts, avantApresGameDefinition.ts), layer: games
- src/games/nombres-pair-impair/ (PairImpairGame.vue, PairImpairBaskets.vue, pairImpairExerciseGenerator.ts, pairImpairGameDefinition.ts), layer: games
- src/games/nombres-dizaines-unites/ (DizainesUnitesGame.vue, DizainesUnitesPieces.vue, dizainesUnitesExerciseGenerator.ts, numberWords.ts, dizainesUnitesGameDefinition.ts), layer: games
- src/locales/frAvantApres.ts, frPairImpair.ts, frDizainesUnites.ts, fr.ts (registration), layer: locales
- src/games/gameRegistry.ts (3 registrations), layer: games

## What respects the rules
- One folder per game, no other new folder; one locale file per game, all under 175 lines (largest seen: AvantApresGame.vue 170).
- PairImpairGame.vue was 186 lines; sent back once, split into PairImpairBaskets.vue (now 134 + 73 lines, as reported by the worker, not re-counted by me).
- No hex colours in the new .vue files (Grep found none).
- No schema change, no new package, no assets (emoji and CSS shapes).
- Files that must not be touched (playGentleOops.ts, speakTip.ts, failureReactionStore.ts) were not part of any task.

## What does not respect the rules and what to do
- Dizaines et unités does not use `numberValue`; it uses the plan's fixed ranges, with only level 5 growing through `extraSteps`. The brief asked for `numberValue` and `extraSteps` to be used. Decide whether this is accepted.
- Pair ou impair: a failed placement sends the engine a placeholder answer string (`card:parity`) instead of the full layout. Check that the bilan shows it sensibly.
- Avant et après does not use `extraSteps` directly (it relies on `numberValue`, which already grows with it).
- Long one-line CSS rules in AvantApresGame.vue (readability only).

## Not verified
- `scripts/check-rules.mjs` does not exist: not run. `cargo check` not relevant (no backend change).
- `npm run build` passed for each worker; I did not rerun it after the G2 split except as reported by the worker.
- Nothing was played: drag and tap-then-tap, the engine's no-repeat guard, wrong answer after the first slot (Avant et après), card returning to the pile (Pair ou impair), the look against mocks 6, 17 and 20, and the phone-to-desktop layout.
- Theme colours: `info` and `secondary`/`on-secondary` are not defined in src/main.ts (Vuetify defaults assumed). `info` is already used by the tested PlusPetitGrandPile; `secondary` and `on-secondary` in AvantApresGame.vue are unconfirmed.
- Pair ou impair level 3 rule (small numbers under 10 dropped when N is above 10) is the worker's reading of the plan row and needs confirmation.

## Process
- No worker stopped with NEEDS_INPUT or DB-NEED. One review send-back (file over 175 lines). Next plan: tell workers the 175-line limit per .vue file up front.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Play all three games on a real window (levels 1-5, mouse and tap) | yes |
| Confirm the Pair ou impair level 3 rule | yes |
| Accept or change Dizaines et unités not using numberValue | yes |
| Add `secondary` and `on-secondary` to the theme if missing | yes |
