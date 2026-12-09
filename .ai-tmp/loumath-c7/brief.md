# Brief loumath-c7: C7, letters and words games

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md` (open content rule!), `client-context.md` (C3, C4, C7, C9, C10, C13, C14, C17 and decisions), `app-informations.md` (sections "Jeux de français et d’anglais", the word lists, sources, the `parametre` settings for word lists), the mocks `src/mocks/1c. Choisir un jeu de lettres.png`, `1d. Choisir un jeu de mots.png`, `11. Mots · Ordre alphabétique.png`, `12. Lettres · Avant et après.png`, `13. Mots · Lettres manquantes.png`, `23. Lettres · Le son mystère.png`, `24. Mots · Syllabes à assembler.png`, `25. Mots · Phrase mélangée.png`, `26. Mots · Un ou une.png`, `27. Mots · Mini-dictée.png`. Sub-agents do not inherit context: give these paths to every worker. Say up front: every `.vue` and `.ts` file stays under 175 lines (split a game into a component per role from the start); colours only from the theme `src/theme/loumathTheme.ts` through `rgb(var(--v-theme-<name>))` or Vuetify colour props, never hex; run `npm run build` and `node scripts/check-theme-colors.mjs` after UI work and show the outputs.

## Inventory
- 21 number/arithmetic games are built (folders `src/games/nombres-*`), each with a game component, an exercise generator and a game definition; registry `src/games/gameRegistry.ts`; `src/types/game.ts` (GameDefinition has the optional `explainMistake(exercise, givenAnswer)` hook; GeneratorContext has level, effectiveLevel, numberValue, extraSteps, aids). Difficulty rule only in `src/helpers/crownDifficulty.ts`: use the context values, never recompute it in a game. Texts: one file per game in `src/locales/` (pattern `frAvantApres.ts`, registered in `fr.ts`). Shared helpers exist (`readAloud`, `NumericAnswerInput`, `speakTip`): reuse them when the logic is the same.
- C9 done (failure reaction, courage star, mistakes mini-game); the engine handles correction timing, bilan, crowns, replay.
- The `jeu` rows and codes are in `src-tauri/src/storage/seed_games.rs` (find those of the letters and words games). The student settings already include the study year and the word lists (C3): find how the lists are chosen and stored (`src/types/settings.ts`, `src/components/Settings*`, the backend settings) and reuse them; do not duplicate a second source.
- Subject screens for letters and words exist through `SubjectView`; the games must appear there once registered.

## Need (C7)
The games of letters and words, with the engine (5 levels, 10 exercises, 7 of 10 to pass, correction timing per level as in the plan table of `app-informations.md`, bilan with explanations, difficulty through the crown rule without cap and no unbounded loop), in this order:
1. Lettres · avant et après (mock 12)
2. Lettres · lettre manquante (plan row "Lettres (lettre manquante)"; if no mock, follow the plan row and the look of game 1)
3. Mots · ordre alphabétique (mock 11)
4. Mots · lettres manquantes, drag and drop of letters (mock 13)
5. Lettres · le son mystère (mock 23)
6. Mots · syllabes à assembler (mock 24)
7. Mots · phrase mélangée (mock 25)
8. Mots · un ou une (mock 26)
9. Mots · mini-dictée (mock 27), with the device voice reading the word
Use the Québec ministry spelling list by study year (with the previous years) for the word games, as the plan says.

## Open-content gate (mandatory, first task)
Before any word list is added, the first task must establish the SOURCE of the word data: the Ministère de l'Éducation du Québec "liste orthographique" is NOT automatically free. Check the actual licence of the source (the Québec government open licence or Creative Commons CC BY 4.0 is acceptable; anything unclear, non-commercial, "all rights reserved" or scraped from a book is NOT). The workers cannot download files (no shell) but may read pages with WebFetch. If the licence is not clearly open, or the data cannot be obtained as text in the repo, stop with NEEDS_INPUT and propose options (a smaller hand-written list of common words written by us, or another open dictionary such as Lexique or Wiktionnaire with its licence); do NOT invent that a licence is open. Every list file must be recorded in the credits with source, author, licence and link (add the credits records in the way the project already does it, or note in the review what is missing for C14/C17 since the credits page may not exist yet). Syllable splits, sounds and French articles (un/une) must be correct French: say how the data was verified (a worker cannot prove correctness: list it in "Not verified" and keep the lists small and reviewable by the user).

## Objective (testable)
- Each game is registered in `gameRegistry.ts`, one folder each under `src/games/` (names like `lettres-avant-apres`, `mots-ordre-alphabetique`: choose them to match the `jeu.code` values), listed on its subject screen, playable from level 1 to 5.
- Each follows its mock and plan row; mouse (drag and drop where the mock has it) AND tap-then-tap; large touch targets; responsive phone to wide desktop; reduced motion respected.
- Random exercises, never the same twice in a row, a French explanation for each (that reads well aloud); `explainMistake` only when the tip depends on the wrong answer.
- Data (words, syllables, sentences, sounds) in data files with the one role "content data" in an existing folder where it fits (for example under each game folder); a new top-level folder (such as `src/data/`) is the user's decision: NEEDS_INPUT if needed.
- Texts only from new files in `src/locales/` (one per game, each under 175 lines, registered).
- `npm run build` and the theme check outputs seen. Workers cannot play: list what was not checked.

## Constraints
- Philosophy: one role per file, no abbreviated names, no magic values, no dead code, explicit errors; no new package; no new folder besides the game folders; a schema need is a DB-NEED for db-agent (none expected).
- Open content only: emoji and CSS/SVG shapes drawn in code; any image or sound must be CC0, CC BY, CC BY-SA or MIT with a credits record; the device voice is allowed (C14). If unsure about any licence, stop and ask.
- Build and review the games one after the other in the order above; stop at the first failure or NEEDS_INPUT. If a plan row is unclear, stop with NEEDS_INPUT and propose the plan (a teaching idea must be confirmed by the user before it is built). Do not add ideas of your own; list proposals in the review.
- Since this is a big run: if the architect judges that more than 4 games in one run is too much, it must build the games in the order above, stop after the gate task and the first 4 games, write review.md, and report which games remain.
