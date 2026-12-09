# Brief loumath-fixes2: voice pause, Dizaines et unités with crowns, one central colour theme

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md`, `app-informations.md` (Dizaines et unités row of its level plan). Sub-agents do not inherit context: give these paths to every worker. Each `.vue` and `.ts` file must stay under 175 lines (tell workers up front).

## Task A: the voice starts a little earlier (user, 2026-12-08)
`src/stores/failureReactionStore.ts` has `PAUSE_BEFORE_VOICE_MILLISECONDS = 500` added after the sound ends (`OOPS_DURATION_MILLISECONDS`). The user wants the voice to start "a little earlier": reduce the pause to 200 ms. Keep the pause (the "ho-ho-hooooo" must stay audible), the timer cleared in `resetExercise`, and everything else. One constant, nothing else changes.

## Task B: Dizaines et unités must rise with the crowns (user confirmed, 2026-12-08)
`src/games/nombres-dizaines-unites/dizainesUnitesExerciseGenerator.ts` ignores `numberValue` and uses the plan's fixed ranges (only level 5 grows with `extraSteps`). The rule decided by the user: difficulty of EVERY game rises with the crowns through the single rule in `src/helpers/crownDifficulty.ts` (effective level = min(5, level + crowns); N = numberValue; extraSteps past level 5). Make the generator use the context the same way the other games do (`effectiveLevel` for the traits of the plan row, `numberValue` and `extraSteps` for the size of the numbers), keeping the plan's traits per effective level (see `app-informations.md`). With 0 crowns, level 1 must keep the plan's level 1 ranges; no loop without bound; numbers stay valid for the pieces display (check `DizainesUnitesPieces.vue` handles large numbers: if a number of 4+ digits needs a new display, say so, do not invent one). Update the explanation if needed. Do not recompute the crown rule inside the game.

## Task C: one central colour theme (user: "the colour theme must be centralised in one place so nothing changes or is forgotten")
Inventory: the only theme is `loumath` in `src/main.ts` (lines 12-36), a custom Vuetify theme with: background, surface, primary, ink, ink-soft, nombres, lettres, mots, anglais, crown, crown-soft, crown-ink. Components read it through `rgb(var(--v-theme-<name>))` and Vuetify `color="..."` props. Games use tokens that this theme does NOT define: `secondary`, `on-secondary`, `info`, `success`, `warning`, `on-primary`, `surface-variant` (Grep `--v-theme-` in `src/`). A custom theme does not inherit Vuetify's light defaults, so these may resolve to nothing.
Objective:
1. List every token used in `src/` (CSS `--v-theme-*` and Vuetify color props such as `color="primary"`, `color="secondary"`, `color="error"`...) and decide for each: defined in the theme, or replaced by an existing token if the same colour is meant. Do NOT change the look of what already displays correctly (the user tested Compare, Compter, Mets en ordre, Plus petit ou plus grand: keep what they show). Pick colours for the missing tokens from the existing palette family (violet / pink / blue), accessible contrast with their `on-` text colour, and gentle (no harsh red for mistakes).
2. Move the whole theme definition (all colours, including every `on-*` token it needs) out of `main.ts` into ONE theme file, and import it in `main.ts`. Hex values appear only in that file (Grep `#[0-9a-fA-F]{3,8}` in `.vue`, other `.ts` and `.css` files of `src/` must find none; fonts or generated files excepted, say which).
3. Put the file in an existing folder if one fits its role (look at `src/`: for example a config-like folder). Creating a new folder is the user's decision: if none fits, stop with NEEDS_INPUT proposing the name; do not create it.
4. Add a check so that nothing is forgotten: a small script that lists every `--v-theme-<name>` and `color="<name>"` used in `src/` and fails if one is not defined in the theme file (put it in `scripts/` if the folder exists, plain Node, no package; if `scripts/` does not exist, NEEDS_INPUT). Run it and show its output; also state the command to run it. Do not add it to any build step without telling the user.
5. `npm run build` output seen; list what could not be checked (the look on screen).

## Constraints
- Philosophy: one role per file, no abbreviated names, no magic values, no dead code, explicit errors, remove what the change makes unused. No new package, no new folder without the user's decision, no `tauri.conf.json` change.
- Order: A, B, C one after the other (different files); stop at the first failure.
- A check counts only if its output was seen. `node scripts/check-rules.mjs` may not exist. Say plainly what was not played.
