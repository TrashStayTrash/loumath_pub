# Brief loumath-c5d: C5, last group of number games: La monnaie, L'heure, Mémoire des calculs

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md` (C4, C5, C9, C10, C14, C17 and decisions), `app-informations.md` (level plans and rules), and the mocks `src/mocks/16. Nombres · La monnaie.png`, `src/mocks/21. Nombres · L’heure.png`, `src/mocks/22. Nombres · Mémoire des calculs.png`. Sub-agents do not inherit context: give these paths to every worker. Say up front: every `.vue` and `.ts` file stays under 175 lines (split a game into a component per role from the start); colours only from the theme `src/theme/loumathTheme.ts` through `rgb(var(--v-theme-<name>))` or Vuetify colour props, never hex; run `node scripts/check-theme-colors.mjs` after UI work and show its output.

## Inventory
- Built games (each folder has a game component, an exercise generator and a game definition; larger ones have sub-components): `src/games/nombres-compare`, `-compter`, `-ordre`, `-plus-petit-grand`, `-avant-apres`, `-pair-impair`, `-dizaines-unites`, `-droite-numerique`, `-suites`. Registry `src/games/gameRegistry.ts`. `src/types/game.ts` (GameDefinition has an optional `explainMistake(exercise, givenAnswer)` hook; GeneratorContext has level, effectiveLevel, numberValue, extraSteps, aids). Difficulty rule only in `src/helpers/crownDifficulty.ts`: use the context values, never recompute it in a game. Texts: one file per game in `src/locales/` (pattern `frAvantApres.ts`, registered in `fr.ts`).
- C9 done: a wrong answer triggers shake, sound, written and spoken tip through the failure store using `explanation` (or `explainMistake`); copy how an existing game hands its answers to the engine. Each exercise needs a clear French `explanation` that reads well aloud.
- The `jeu` rows exist in `src-tauri/src/storage/seed_games.rs` (find the codes of the three games).
- Level plans: look in `app-informations.md` for each game. If a plan row is missing, stop with NEEDS_INPUT and propose the plan (a teaching idea must be confirmed by the user before it is built).

## Need (C5)
Add these 3 games with the engine: 5 levels, 10 exercises, 7 of 10 to pass, correction timing per level as in the plan, bilan with explanations, difficulty through the crown rule without cap (no unbounded loop; if a display cannot handle large values, cap it and say so in the review).

## Objective (testable)
- The three games are registered in `gameRegistry.ts`, one folder each under `src/games/` (no other new folder), listed on the numbers subject screen, playable from level 1 to 5.
- Each follows its mock and plan row; mouse (drag and drop where the mock has it) AND tap-then-tap; large touch targets; responsive phone to wide desktop; reduced motion respected.
- Random exercises, never the same twice in a row, a French explanation for each; `explainMistake` only if the tip depends on the wrong answer.
- La monnaie: coins and bills of Canadian dollars. Do NOT use photos or official designs (copyright of the Royal Canadian Mint and the Bank of Canada): draw coins and bills with CSS shapes and the amount text (1 ¢ to 2 $, then 5 $ and more, as the plan says), coloured from the theme. If you think an image is needed, stop with NEEDS_INPUT.
- L'heure: the clock is drawn with SVG or CSS (no image file); the spoken or written French time format of Québec (for example « 3 h 30 »); the minutes and hours values must be consistent with the explanation.
- Mémoire des calculs: a card-flip memory game; no timer of its own beyond what the engine provides; keep the 10-exercise rule meaningful (check how the plan defines one exercise).
- Texts only from new files in `src/locales/` (one per game, under 175 lines, registered).
- `npm run build` and the theme check output seen. Workers cannot play: list what was not checked.

## Constraints
- Philosophy: one role per file, no abbreviated names, no magic values, no dead code, explicit errors; no new package; no new folder besides the three game folders; a schema need is a DB-NEED for db-agent (none expected).
- Open content only: emoji and CSS/SVG shapes drawn in code; any image or sound must be CC0, CC BY, CC BY-SA or MIT with a credits record; if unsure stop and ask.
- Build and review one game after the other (La monnaie, L'heure, Mémoire des calculs); stop at the first failure. Do not add ideas of your own (no new aids, no new settings): list proposals in the review.
