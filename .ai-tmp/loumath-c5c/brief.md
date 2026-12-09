# Brief loumath-c5c: C5, third group of number games: Droite numérique and Suites à compléter

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md` (C4, C5, C9, C10 and decisions), `app-informations.md` (level plans and rules), and the mocks `src/mocks/18. Nombres · Droite numérique.png` and `src/mocks/19. Nombres · Suites à compléter.png`. Sub-agents do not inherit context: give these paths to every worker. Say up front: every `.vue` and `.ts` file stays under 175 lines (split a game into a component per role from the start); colours only from the theme `src/theme/loumathTheme.ts` through `rgb(var(--v-theme-<name>))` or Vuetify colour props, never hex; run `node scripts/check-theme-colors.mjs` after UI work and show its output.

## Inventory
- Engine and games built: `src/games/nombres-compare`, `nombres-compter`, `nombres-ordre`, `nombres-plus-petit-grand`, `nombres-avant-apres`, `nombres-pair-impair`, `nombres-dizaines-unites` (each folder has a game component, an exercise generator and a game definition; the larger ones have sub-components). Registry `src/games/gameRegistry.ts`. `src/types/game.ts` (GameDefinition now has an optional `explainMistake(exercise, givenAnswer)` hook; GeneratorContext has level, effectiveLevel, numberValue, extraSteps, aids). Difficulty rule only in `src/helpers/crownDifficulty.ts`: use `effectiveLevel`, `numberValue` and `extraSteps` from the context; never recompute it in a game. Texts: one file per game in `src/locales/` (pattern `frAvantApres.ts`, registered in `fr.ts`).
- C9 done: wrong answers trigger shake, sound, written and spoken tip through the failure store using `explanation` (or the `explainMistake` hook); copy how an existing game hands its answers to the engine; do not create another path. Each exercise needs a clear French `explanation` that reads well aloud.
- The `jeu` rows exist in `src-tauri/src/storage/seed_games.rs` (find the codes of the two games and reuse them).
- Level plans: look in `app-informations.md` for the two games. If a plan row is missing for one of them, stop with NEEDS_INPUT and propose the plan (a teaching idea must be confirmed by the user before it is built).

## Need (C5)
Add these 2 games with the engine: 5 levels, 10 exercises, 7 of 10 to pass, correction timing per level as in the plan, bilan with explanations, difficulty through the crown rule (it keeps rising without cap: no loop without bound, no layout that breaks with large numbers; if a display cannot handle large N, cap it and say so in the review).

## Objective (testable)
- Both games are registered in `gameRegistry.ts`, one folder each under `src/games/` (no other new folder), listed on the numbers subject screen through the existing `jeu` rows, playable from level 1 to 5.
- Each follows its mock and its plan row; works with mouse (drag and drop where the mock has it) AND tap-then-tap; large touch targets; responsive from phone to wide desktop; reduced-motion respected.
- Random exercises, never the same twice in a row (the engine guards this; check), a French explanation for each, mistake tip through `explainMistake` only if the explanation depends on the wrong answer.
- Texts only from new files in `src/locales/` (one per game, under 175 lines, registered).
- `npm run build` and the theme check output seen. Workers cannot play: list what was not checked.

## Constraints
- Philosophy: one role per file, no abbreviated names, no magic values, no dead code, explicit errors; no new package; no new folder besides the two game folders; a schema need is a DB-NEED for db-agent (none expected).
- Open content only: use emoji and CSS shapes; any image or sound must be CC0, CC BY, CC BY-SA or MIT with a credits record; if unsure stop and ask.
- Build and review the games one after the other (Droite numérique, then Suites à compléter); stop at the first failure. Do not add ideas of your own (no new aids, no new settings): list proposals in the review. Tell every worker up front the line limit and the colour rules above.
