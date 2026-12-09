# Brief loumath-c5b: C5, second group of number games: Avant et après, Pair ou impair, Dizaines et unités

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md` (C4, C5, C9, C10 and decisions), `app-informations.md` (level plans and rules), and the mocks: `src/mocks/6. Nombres · Avant et après.png`, `20. Nombres · Pair ou impair.png`, `17. Nombres · Dizaines et unités.png`. Sub-agents do not inherit context: give these paths to every worker. Another run (loumath-oopsfix) edits only `src/helpers/playGentleOops.ts`, `speakTip.ts` and `failureReactionStore.ts`: do not touch them.

## Inventory
- Engine and games already built and tested by the user: `src/games/nombres-compare`, `nombres-compter`, `nombres-ordre`, `nombres-plus-petit-grand` (one folder each with a game component, an exercise generator and a game definition), `src/games/gameRegistry.ts`, `src/types/game.ts` (GeneratorContext has level, effectiveLevel, numberValue, extraSteps, aids), `src/helpers/crownDifficulty.ts` (the single difficulty rule: effective level = min(5, level + crowns), N grows without cap), game texts in `src/locales/frCompter.ts`, `frOrdre.ts`, `frPlusPetitGrand.ts`.
- C9 is done: a wrong answer triggers shake, sound and tip through the failure reaction store using each exercise's French `explanation`; retry gives a courage star. New games must give a good `explanation` per exercise and use the same engine hooks as the existing games (copy how Compare or Compter hand answers to the engine; do not create another path).
- The `jeu` rows exist (backend inserts the 26 games by `jeu.code`); find the codes for these three games in the backend and reuse them.
- Level plans: Avant et après is in the table "Jeux de nombres" of `app-informations.md`. Pair ou impair and Dizaines et unités may have no plan table: read the app-informations text and the mocks; if the 5-level plan cannot be derived, stop with NEEDS_INPUT and propose the plan (a teaching idea must be confirmed by the user before being built).

## Need (C5)
Add these 3 games with the engine: 5 levels, 10 exercises, 7 of 10 to pass, correction timing per level as in the plan, bilan with explanations, difficulty through `crownDifficulty` (use `effectiveLevel`, `numberValue` and `extraSteps`; never recompute the rule in a game).

## Objective (testable)
- The three games are registered in `gameRegistry.ts`, one folder each under `src/games/` (no new folder besides these three subfolders), listed on the numbers subject screen through the existing `jeu` rows, and playable from level 1 to 5.
- Each follows its mock and its plan row; works with mouse (drag and drop where the mock has it) and tap-then-tap; large touch targets; responsive phone to wide desktop.
- Each exercise is random, never the same twice in a row (the engine already guards this; check), has a French explanation, and uses extraSteps so that difficulty keeps rising with crowns without breaking (no loop without bound).
- Texts only from new files in `src/locales/` (one per game, under 175 lines each, registered like the existing ones).
- `npm run build` output seen. Nothing can be played by the workers: list what was not checked.

## Constraints
- Philosophy: one role per file, files under 175 lines, no abbreviated names, no magic values, no dead code, explicit errors; split a game into a component per role if it nears the limit (as done for PlusPetitGrandPile).
- No hex colours in `.vue`; no hard-coded French text in screens.
- Any image or sound must be open content (CC0, CC BY, CC BY-SA, MIT) with a credits record; prefer emoji and CSS shapes; if unsure stop and ask.
- No new package, no new folder besides the three game folders; a schema need is a `DB-NEED` for db-agent (no forge in workers).
- Build and review the games one after the other (Avant et après, Pair ou impair, Dizaines et unités); stop at the first failure. Do not add ideas of your own (no new aids, no new settings): list proposals in the review.
