# Brief loumath-c6: C6, additions, soustractions and written problems

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md` (C4, C5, C6, C9, C10, C14, C17 and decisions), `app-informations.md` (the table "Additions, soustractions et problèmes écrits" and the rules), and the mocks `src/mocks/7. Nombres · Additions.png`, `8. Nombres · Soustractions.png`, `9. Problèmes d’addition (écrits).png`, `10. Problèmes de soustraction (écrits).png`. Sub-agents do not inherit context: give these paths to every worker. Say up front: every `.vue` and `.ts` file stays under 175 lines (split a game into a component per role from the start); colours only from the theme `src/theme/loumathTheme.ts` through `rgb(var(--v-theme-<name>))` or Vuetify colour props, never hex; run `npm run build` and `node scripts/check-theme-colors.mjs` after UI work and show the outputs. Another run (loumath-memoshuffle) edits only `src/games/nombres-memoire-calculs/`: do not touch it.

## Inventory
- Games built (each folder has a game component, an exercise generator, a game definition; larger ones have sub-components): `src/games/nombres-compare`, `-compter`, `-ordre`, `-plus-petit-grand`, `-avant-apres`, `-pair-impair`, `-dizaines-unites`, `-droite-numerique`, `-suites`, `-monnaie`, `-heure`, `-memoire-calculs`. Registry `src/games/gameRegistry.ts`. `src/types/game.ts` (GameDefinition has an optional `explainMistake(exercise, givenAnswer)` hook; GeneratorContext has level, effectiveLevel, numberValue, extraSteps, aids). Difficulty rule only in `src/helpers/crownDifficulty.ts`: use the context values, never recompute it in a game. Texts: one file per game in `src/locales/` (pattern `frAvantApres.ts`, registered in `fr.ts`).
- C9 done: a wrong answer triggers shake, sound, written and spoken tip through the failure store using `explanation` (or `explainMistake`); copy how an existing game hands answers to the engine. Speech: `src/helpers/speakTip.ts` (device voice, French Québec when available, with a "skip" state); the failure tip voice has a per-student setting; reading a written problem aloud is a separate, student-triggered action (see below).
- The `jeu` rows exist in `src-tauri/src/storage/seed_games.rs` (find the four codes).
- A screen of the mocks that is engine chrome (level header, stopwatch, crowns, correction chip) is already built by the engine: do not rebuild it.

## Need (C6)
Four games with the engine (5 levels, 10 exercises, 7 of 10 to pass, correction timing per level as in the table, bilan with explanations, difficulty through the crown rule without cap and without unbounded loops):
1. Additions: sum up to 10 with dots to count, up to 20 without carry, up to 50 with carry, up to 100 with the answer typed on the keyboard instead of chosen, up to 1000 with a missing number (25 + ? = 40). Follow the table and mock 7.
2. Soustractions: same logic (dots crossed out, no borrow, borrow, typed answer, missing number), mock 8.
3. Problèmes d'addition (written): sign shown with immediate correction and reading aloud at level 1; the sign is dragged (+ or −) from level 3; correction timing as in the table; mock 9.
4. Problèmes de soustraction (written): same as 3, with at level 5 addition stories mixed in; mock 10.
Reading aloud (C6): a large "Écouter" button on each written problem reads the story with the device voice (browser speech synthesis, French Québec); at level 1 the story is also read aloud once at the start of an exercise. This read-aloud is not tied to the "Voix du conseil" setting; if no French voice exists the button is hidden or disabled kindly and the text stays visible (normal state, not an error). Speech and its cleanup (cancel on a new exercise or on leaving) live in one helper, reusing `speakTip.ts` logic when it is the same business logic. The stories are short, French (Québec), with simple words by level, built from a few templates and lists of names and objects in `src/locales/`; the numbers and the story must agree (a subtraction story never gives a negative result). Typed answers: a numeric keyboard input with validation (digits only, bounded), large targets, the Enter key validates.
Every wrong answer needs an `explanation` that reads well aloud (for written problems, say which operation fits the story and why).

## Objective (testable)
- The four games are registered in `gameRegistry.ts`, one folder each under `src/games/` (no other new folder), listed on the numbers subject screen through the existing `jeu` rows, playable from level 1 to 5.
- Each follows its mock and table row; mouse (drag and drop for the sign) AND tap-then-tap; large touch targets; responsive phone to wide desktop; reduced motion respected.
- Random exercises, never the same twice in a row, a French explanation for each; shared arithmetic helpers (sum and difference generation, carry and borrow detection) go in ONE helper file used by the games, not copied.
- Texts only from new files in `src/locales/` (one per game or per role, each under 175 lines, registered).
- `npm run build` and the theme check outputs seen. Workers cannot play: list what was not checked.

## Constraints
- Philosophy: one role per file, no abbreviated names, no magic values, no dead code, explicit errors; no new package; no new folder besides the four game folders; a schema need is a DB-NEED for db-agent (none expected).
- Open content only: emoji and CSS/SVG shapes drawn in code; any image or sound must be CC0, CC BY, CC BY-SA or MIT with a credits record; if unsure stop and ask.
- Build and review one game after the other (Additions, Soustractions, Problèmes d'addition, Problèmes de soustraction); stop at the first failure. If the table row for a level is unclear, stop with NEEDS_INPUT and propose the plan (a teaching idea must be confirmed by the user). Do not add ideas of your own; list proposals in the review.
