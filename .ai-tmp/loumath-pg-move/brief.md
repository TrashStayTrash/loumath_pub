# Brief loumath-pg-move: move a placed number from one pile to another (Plus petit ou plus grand)

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md`, `app-informations.md` (section "Jeux de nombres", game "Plus petit ou plus grand"), mock `src/mocks/4. Nombres · Plus petit ou plus grand.png`. Sub-agents do not inherit context: give these paths to every worker.

## Inventory
- `src/games/nombres-plus-petit-grand/PlusPetitGrandGame.vue` is exactly 175 lines (the limit). Placed cards are removed from the hand (`pg-card-placed`, hidden) and shown as read-only chips (`pg-chip`) in each pile through `cardsIn(pile)`, which returns only the numbers (card index lost). `placeCard` returns early when a card is already placed, so a placement can never be changed.
- Correction modes: `showVerify` is true for `at_verify` and `at_next_question` (levels where errors are not shown before the student presses the button). In those modes nothing tells the student if a placement is wrong, so a wrong placement cannot be undone today. In the other modes a wrong drop is refused at once, so nothing needs moving.
- Drag handlers: native HTML5 (`draggable`, dragstart, dragover, drop). `dragDropEnabled` was just set to false in `tauri.conf.json` for the PC: do not touch it.

## Need (user request, 2026-12-08)
In Plus petit ou plus grand, when errors are no longer shown before the verify, the student must be able to take a number from one pile and move it to another pile.

## Objective (testable)
1. Only when `showVerify` is true: every chip in a pile can be picked up and put in another pile (and the new pile becomes its placement). Drag with the mouse AND tap-then-tap (tap the chip, then tap the target pile). Dropping on its own pile changes nothing. The chip keeps its card index, so the answer given at verify matches the final piles.
2. When `showVerify` is false (immediate correction), chips stay read-only as today.
3. A chip picked up shows the same selected look as a selected card (same selected style class); the pile counts update; the verify button stays disabled until all cards are placed; no regression for placing from the hand.
4. The chips and their move logic live in a new small component and/or helper in `src/games/nombres-plus-petit-grand/` so that `PlusPetitGrandGame.vue` ends well under 175 lines (suggest: a `PlusPetitGrandPile.vue` for one pile, keeping its style there). No new folder.
5. Chips are large enough for touch (min 44 px high), accessible labels from `src/locales/frPlusPetitGrand.ts` (French, no hard-coded text); one new label for "chip selected / move" is allowed.
6. `npm run build` output seen. Manual check to give to the user: play at level 4 (or any level with the verify button), place a card in the wrong pile, drag it to the right pile, then do the same with tap then tap.

## Constraints
- One role per file, no abbreviated names, no magic values, no dead code, files under 175 lines; remove what the change makes unused.
- Same selection logic must not be duplicated between hand cards and chips if it can be shared.
- Responsive from phone to wide desktop; touch targets large; everything in French (Québec).
- A check counts only if its output was seen. `node scripts/check-rules.mjs` may not exist.
