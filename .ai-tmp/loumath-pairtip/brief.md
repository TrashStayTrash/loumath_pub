# Brief loumath-pairtip: remove the redundancy in the Pair ou impair mistake tips

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`. Files under 175 lines; no hex colours; no new folder or package.

## Inventory
- `src/games/nombres-pair-impair/pairImpairMistakeTip.ts` builds the tip: "{number} est impair." or "{number} est pair." then the text `pairImpair.explanation` from `src/locales/frPairImpair.ts`: "Un nombre est pair s’il finit par 0, 2, 4, 6 ou 8. Pairs : {evens}. Impairs : {odds}." The same `pairImpair.explanation` is also the normal exercise explanation shown in the bilan (keep it working there; read how it is used before changing it).

## Need (user, 2026-12-08)
- Even number put in the odd basket: the start ("4 est pair.") is right; only remove the redundancy of the "Pairs : …" list that follows (it repeats what the start already says).
- Odd number put in the even basket: after "7 est impair.", the rule must say that a number is odd when it ends with 1, 3, 5, 7 or 9, and remove the redundancy of the "Impairs : …" list.

## Objective
- Even in odd: "{number} est pair. Un nombre est pair s’il finit par 0, 2, 4, 6 ou 8. Impairs : {odds}." (no "Pairs :" list).
- Odd in even: "{number} est impair. Un nombre est impair s’il finit par 1, 3, 5, 7 ou 9. Pairs : {evens}." (no "Impairs :" list).
- The bilan explanation of an exercise stays as it is today (rule for even plus both lists) unless reading shows it shares the key in a way that forces a change; say so if it does.
- The texts are new keys in `src/locales/frPairImpair.ts` (no hard-coded French in the code); remove any key or code this makes unused. If `{odds}` or `{evens}` is empty the existing "aucun" text must still read well.
- `npm run build` output seen. The tip is read aloud: check by reading that it sounds natural.
