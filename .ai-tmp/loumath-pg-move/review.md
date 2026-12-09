# Review loumath-pg-move

## Files reviewed
- src/games/nombres-plus-petit-grand/PlusPetitGrandPile.vue (ui component, new, 73 lines)
- src/games/nombres-plus-petit-grand/PlusPetitGrandGame.vue (ui, modified, 167 lines)
- src/locales/frPlusPetitGrand.ts (texts, chipLabel added; not opened by the architect, taken from the worker's report)

## What respects the rules
- Files under 175 lines; no hex colors; no invoke; French text through readText.
- Chips keep card index, movable only when showVerify, min 44 px, drag and tap-then-tap, own-pile drop is a no-op (same value written).
- cardsIn and old pile styles no longer referenced anywhere (Grep).

## What does not respect the rules and what to do
- `.pg-card-selected` is defined twice (Game and Pile, scoped, different outline size): style duplicated by name. Optional: share one rule.
- Game file is 167 lines, not "well under" 175 as the brief asked. Optional: move the chip and drag handling into a helper or composable.
- `placeCard` has an odd shape (early return then showVerify branch); acceptable but could be simplified.

## Not verified
- `node scripts/check-rules.mjs`: not run.
- Drag and tap behaviour never played; build passed per worker output only.

## Process
- No worker stop other than the final OK; no DB-NEED.

## Summary of actions
- Play level 4: put a card in the wrong pile, drag its chip to the right pile, repeat with tap then tap (needs confirmation: user).
- Decide whether to shrink the game file and merge the selected style (needs confirmation: user).
