# Brief loumath-memoshuffle: Mémoire des calculs, "Recommencer" must reshuffle the cards

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`. Files under 175 lines; colours only from `src/theme/loumathTheme.ts`; run `npm run build` and `node scripts/check-theme-colors.mjs` and show the outputs. No new folder or package.

## Need (user, 2026-12-08)
In `src/games/nombres-memoire-calculs/` the "Recommencer" button (shown at the maximum of errors) turns the same cards back without reshuffling. The user wants the cards reshuffled.

## Objective
- "Recommencer" resets errors and found pairs AND draws a new random order of the same pairs (read `memoireDeck.ts`, `memoireExerciseGenerator.ts`, `MemoireGame.vue`, `MemoireCard.vue`: the order is probably fixed in the exercise statement; shuffle in one place, with an injectable random source like the generators, never mutate the exercise statement stored for the bilan).
- The bilan and the recorded exercise stay coherent (the statement of the exercise is not changed by the reshuffle).
- No timer left running; the card order changes visibly (cards flip back first).
- Remove what the change makes unused. Say plainly that it was not played; manual check: reach the maximum of errors, press "Recommencer", see a different order.
