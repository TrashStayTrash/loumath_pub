# Change 3 (follow-up of change 2, user decisions 2026-12-08)

Project root: C:/Users/naqui/OneDrive/Bureau/Lou/loumath. Same rules as brief.md, CLAUDE.md and client-context.md. Tasks named J1.. Read the "Change 2" section of review.md first (pool sizes).

## Need
1. **More content so every level gives 10 different items** (user said yes):
   - Phrase mélangée (`src/data/sentences/shortSentences.ts`, generator in `src/games/mots-phrase-melangee/`): every level must have at least 10 distinct sentences (today 8, 7, 6, 7, 7). Write NEW original short French (Québec) sentences, correct grammar and spelling, suited to the word count of each level (3, 4, 5, 6 words; level 5 same size as level 4 plus the final punctuation . ? !), vocabulary a 6 to 12 year old knows. Keep the existing sentences. No copied text from books or websites.
   - Mini-dictée level 5 for year 1 (3 words) and year 2 (9 words): reach at least 10 words. Words must come from the Ministry spelling list data already in `src/data/words/` (decision of C7: only the words needed, one data file per year, source and status stay in the file and in the credits). Do not invent words and do not copy more of the Ministry list than needed. If the level-5 rule ("mots longs avec accents") cannot reach 10 words from the lists of that year and earlier years, stop with NEEDS_INPUT and say how many words each option gives.
   - NOT in scope: Lettres avant et après level 1 (4 letters) and level 2: the pool comes from the difficulty plan; do not change it, only report that repeats remain there.
2. **Son mystère levels 1 to 3**: restore the previous draw: pick a SOUND first, then a word of that sound, as before change 2. Keep the no-repeat rule: a word never comes twice in one level run (use the shared `src/helpers/pickUnusedItem.ts`; a sound whose words are all used is skipped; when everything is used a new round starts as the helper already does). The set of sounds per level is unchanged. Do not duplicate the repeat logic in the game folder.

## Acceptance
- Read the data to count: every Phrase mélangée level has at least 10 distinct sentences (no duplicates, no sentence with the wrong word count for its level); Mini-dictée level 5 years 1 and 2 have at least 10 words (or NEEDS_INPUT).
- `npm run build`, `node scripts/check-credits.mjs`, `node scripts/check-theme-colors.mjs` run and outputs seen. Files under 175 lines for locale files; split data files if they grow too long (existing folder only).
- Append a "Change 3" section to review.md: files touched, new counts per level, what is not verified (spelling and grammar of the new sentences must be proofread by the user; real app).
- Do not implement ideas of your own: list them as ideas.
