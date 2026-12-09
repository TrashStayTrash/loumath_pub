# Change 2 (user test feedback on C7 word/letter games and memory games)

Project root: C:/Users/naqui/OneDrive/Bureau/Lou/loumath. Same rules as brief.md (and CLAUDE.md, client-context.md). Folders: one plan with tasks H1.., name game folders as they exist (dashes). Shared engine/helper changes go in their own task BEFORE the game tasks (lesson from the C8 review).

## Need (decisions of the user, 2026-12-08)
1. **No repeated item inside one level run.** In one run of 10 exercises of one level, the same item (word, sentence, middle letter...) never comes twice. Each exercise is new. Items to deduplicate per game:
   - Mots · Syllabes à assembler: the word.
   - Mots · Phrase mélangée: the sentence.
   - Mots · Un ou une: the word.
   - Mots · Mini-dictée: the word.
   - Lettres · Avant et après: the middle letter.
   - Lettres · Son mystère: the word.
   When a level has fewer than 10 distinct items (e.g. Lettres avant et après level 1, letters A to F), repeat ONLY when every item has been used, start a new round with no duplicate inside the round and never the same item twice in a row (the existing "never the same twice in a row" rule stays). Do not widen the pools (that would change the difficulty plan in app-informations.md). Keep ONE shared mechanism (one helper file in src/helpers/, or an engine hook) used by all six games; do not copy logic per game; check how the engine already avoids the same exercise twice in a row (C4) and build on it. Replaying a level starts a new run.
2. **Syllabes à assembler: the word is never displayed**, at no level (today `showWord` is true below level 3 in `src/games/mots-syllabes/syllableGenerator.ts`; `MotsSyllabesGame.vue` shows it beside the sound icon). The word is only heard through the sound icon (device voice) at levels 1 to 5. Update the question texts in src/locales, the tile hints, and the tests if any; remove the code and texts that become unused (e.g. `showWord`, `syllabes.wordShown`, `questionShown`) after checking they are unused elsewhere. app-informations.md says level 1-2 show the word: update that line of app-informations.md (it is a reference file; report the edit).
3. **Mini-dictée levels 4 and 5**: pressing Enter on the keyboard is the same as clicking the "Vérifier" button (same action, same guards: nothing happens if the answer is empty or already checked). Levels 1-3 keep their behaviour.
4. **Memory games** (Nombres · Mémoire des calculs, Anglais · Mémoire mot-image): face-down cards must show their full outline (contour) clearly; today the edge is hard to see. Fix the card back style so the whole border is visible on both games, colours only through src/theme/loumathTheme.ts, one shared style if both cards use the same look. Check the result at small and large widths.

## Acceptance
- Grep shows the deduplication mechanism defined once and used by the six games; no per-game copies.
- A node or unit style check is not available: if no test runner exists, say so; do not claim a pass. Verify by reading the generators that 10 exercises in one level run give 10 distinct items when the pool has 10 or more.
- `npm run build`, `node scripts/check-credits.mjs`, `node scripts/check-theme-colors.mjs` run and outputs seen.
- Append a "Change 2" section to .ai-tmp/loumath-c8/review.md: files touched, code removed, pool sizes per level for the six games (so the user sees where repeats are unavoidable), and "Not verified" (the real app: card outline, Enter key, voice, repeats).
- Do not implement ideas of your own: list them as ideas.
