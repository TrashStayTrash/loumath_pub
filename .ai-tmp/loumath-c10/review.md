# Review loumath-c10

## Files reviewed (file, layer, origin)
- src-tauri/src/game_series/crown_queries.rs, finish_game_series.rs, finish_game_series_dto.rs (backend, B1)
- src-tauri/src/game_series/restart_game_series.rs, restart_game_series_queries.rs, start_game_series.rs, start_game_series_dto.rs, mod.rs, lib.rs (backend, B2)
- src/stores/gameEngineStore.ts, exerciseDrawStore.ts (stores, U1/U2)
- src/helpers/crownDifficulty.ts, src/types/game.ts, src/types/gameSeries.ts, src/api/gameSeries.ts (U2)
- src/games/nombres-compare/compareExerciseGenerator.ts (U3)
- subjectGamesStore.ts, GameCard, GameBilan, GameFrame, GameView, locales (U4)
- src/games/nombres-compter, nombres-ordre, nombres-plus-petit-grand, gameRegistry.ts, src/locales/frCompter.ts, frOrdre.ts, frPlusPetitGrand.ts (G1S-G3L)

## What respects the rules
- Crown inserted in the finish transaction at level 5 pass; crown_count returned. Replay command restart_game_series only for finished games, crowns kept.
- One difficulty helper with a documented table (crownDifficulty.ts); effective level = min(5, level + crowns), N from number_levels; capped. number_limit fully removed (Grep: none in src or src-tauri).
- Store split done; no unused names found by Grep for number_limit / questionTap.
- The 3 games are one folder each, registered, texts in src/locales.

## What does not respect the rules / to do
- Behaviour change at 0 crowns: dots now disappear from level 2 (previously independent of level). Matches the plan but differs from "0 crowns equals today"; confirm with the user.
- PlusPetitGrandGame.vue is exactly 175 lines (at the limit).
- Compter level 5 cap of 60 is a worker choice (plan gives no number); Mets en ordre toggle is read-only and levels 2 and 3 use the same rule; Plus petit level 1 uses reference 5 (plan) while the mock shows 3. Need user confirmation.
- Compter does not use the dots aid.
- A finished card on the subject screen no longer opens the game, only the replay button.

## Not verified
- Runtime behaviour: nothing was played in the app (replay, crown insert, drag and tap-then-tap in the 3 games, crown display).
- `node scripts/check-rules.mjs` does not exist (not run).
- `cargo check` and `cargo clippy` passed for B1 and B2 per workers (warnings only in generated and older files); `npm run build` passed per workers (chunk-size warning). I did not rerun them myself.
- Hex colour check in src/games .vue: Grep found none.

## Process
- No DB-NEED, no worker stop, no planning miss; schema was sufficient (no db task).

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Confirm dots vanish from level 2 even at 0 crowns | yes |
| Confirm worker choices on Compter cap 60, Ordre toggle, Plus petit reference 5 | yes |
| Play the app to test replay and the 3 games | yes (user) |

## Change 1 (U5, confirmed by the user)
- Dots only at effective level 1: confirmed, unchanged. The Compter 60 cap and the level 5 reference questions in "What does not respect" remain for the other choices; the 60 cap is now the plan level 5 value.
- No cap: extraSteps = max(0, level + crowns - 5). Effective level = min(5, level + crowns). N = number_levels[effective level - 1] up to level 5, then number_levels[4] x (1 + extraSteps). Compter largest count = 60 + 20 x extraSteps. extraSteps is on GeneratorContext.
- Large N: Compare, Ordre and Plus petit need no change (ranges scale, fixed card counts, no unbounded loop), by code reading only.
- Checks: `npm run build` passed (output seen by worker). Not verified: Compter layout with very large counts (e.g. 160 stars) was not run in a browser; check-rules.mjs does not exist.

## Final difficulty table (for the user)
Effective level = min(5, level + crowns). extraSteps = max(0, level + crowns - 5). N = number_levels[effective level - 1], or number_levels[4] x (1 + extraSteps) past level 5. Compter max count = 60 + 20 x extraSteps at effective level 5. Dots (count_dots) only at effective level 1. Other aids unchanged. Displayed level stays 1 to 5.
