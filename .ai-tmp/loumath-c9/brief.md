# Brief loumath-c9: rewarding failure (client-context C9)

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md` (items C4, C9, C10, C14, C15, C17 and the decisions), `app-informations.md` (sections on failing, the reponse table, assets and audio sources, game rules), the mocks in `src/mocks/` for the games. Sub-agents do not inherit context: give these paths to every worker.

## Inventory
- Engine: `src/stores/gameEngineStore.ts` and the files split from it (check line counts: every file under 175 lines), `src/views/GameView.vue`, `src/components/GameBilan.vue`, `GameFrame.vue`, `GameMessage.vue`, `src/games/*` (4 games: nombres.compare, compter, ordre, plus-petit-grand), `src/types/game.ts` (GeneratedExercise has `explanation`, a short French sentence shown today only in the bilan), backend `src-tauri/src/game_series/` (record_exercise stores every answer in the `reponse` table with the statement JSON and `reussi`).
- Retry flow: a wrong answer in modes with immediate correction gives "retry" and the student answers again; an exercise counts as passed only if done without error.
- `feedback.tryAgain` texts exist in `src/locales/`. Check first what exists (animations, sounds, speech, `src/assets`, `assets/audio`) and reuse it.

## Need (C9, and the user's answers of 2026-12-08)
Failing must be fun and rewarded, never punishing (no red, no "faux", no negative score). The user chose:
1. **Reaction at every error**: a shake of the answer or card, a funny sound "hohooooo", then a soft voice that gives a short tip to understand better. The tip is the exercise's existing French `explanation` (or a shorter hint if the generator offers one), read aloud with the device voice (browser speech synthesis, French Québec when available; C14 allows the device voice). A visible text copy of the tip is shown too, because the voice may be missing or muted.
2. **Reward for retrying**: a "star of courage" (animated star + a short French message such as "Bravo d'avoir réessayé !") each time the student answers again after an error. Count the stars of the series and show the count in the bilan. No points, no score change, no effect on the 7-of-10 rule.
3. **Mini-game of the mistakes**: later, from the subject screen: a button on the subject screen that replays the exercises the student failed in that subject's games (taken from the `reponse` table, failed exercises with their statement), one at a time, with no score, no level and no crown; the same star and tip reactions apply; finishing it shows an encouraging message. Define a sensible limit (for example the last 10 failed exercises not yet redone successfully in the mini-game) and report it; if the `reponse` rows cannot rebuild a game's exercise, stop with NEEDS_INPUT.

## Objective (testable)
- A wrong answer in each of the 4 games triggers the shake, the "hohooooo" sound and the spoken and written tip; a retry that follows gives a star and the message; the bilan shows the number of stars; levels, scoring and crowns are unchanged.
- The subject screen offers the mistakes mini-game when there are failed exercises, hides or disables it kindly when there are none; the mini-game replays them using the game components already built.
- Respect the motion preference (reduced motion: no shake, only the text) and a way not to hear sounds follows the device volume; do not add a new setting without asking the philosopher.

## Constraints
- Open content only. The "hohooooo" sound must be CC0, CC BY, CC BY-SA or MIT with a recorded source, author and licence. A worker cannot download files (no shell): the preferred route is to GENERATE the "hohooooo" sound in code with the Web Audio API (a short falling tone, no file, no licence needed) in one helper file. If a real sound file is wanted instead, stop with NEEDS_INPUT. Never add a file without a licence record.
- Speech uses the browser speech synthesis (no package); handle a missing voice or missing API without a silent catch (fall back to the visible text only, as a normal state, not an error).
- No new package, no new folder without NEEDS_INPUT (`src/games/`, `src/components/`, `src/helpers/`, `src/stores/`, `src/api/`, `src/types/`, `src/locales/` exist). Backend: a command to list the failed exercises of a subject; a schema need is `DB-NEED` (db-agent only, no forge in workers). Validate input both sides.
- All French (Québec) texts from `src/locales/` (split files under 175 lines); gentle wording; no hard-coded text; no hex colours.
- Files under 175 lines; one role per file; no abbreviated names; no magic values; no dead code; remove what the change makes unused. Responsive from phone to wide desktop, large touch targets. Do not touch `tauri.conf.json`.
- Do not add other ideas (no streaks, no score, no new settings). List any proposal in the review for the user.
- A check counts only if its output was seen: `npm run build`, `cargo check`, `cargo clippy`. Say plainly what was not run (the real sound, speech and animation cannot be checked without playing).
