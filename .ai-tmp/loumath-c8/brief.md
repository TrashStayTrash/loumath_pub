# Brief C8: jeux d'anglais

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Work folder for this run: `.ai-tmp/loumath-c8/` (same pattern as loumath-c2, loumath-c3).

Read first (sub-agents do not inherit context): `CLAUDE.md`, `client-context.md` (decisions), `app-informations.md` (sections "Jeux de français et d'anglais", "Images : sources libres", "Voix et sons", "Nouveaux jeux"), mocks `src/mocks/14. Anglais · Images et mots.png`, `src/mocks/15. Anglais · Mémoire mot-image.png`, `src/mocks/1e. Choisir un jeu d’anglais.png`.

## Inventory
- Engine and 25 other games exist: `src/games/gameRegistry.ts` (findGame by jeu.code), one sub-folder per game under `src/games/`, shared data in `src/data/` (words, letters, syllables, sentences, credits), texts in `src/locales/*.ts`, crown difficulty rule in `src/helpers/crownDifficulty.ts`, game types in `src/types/game.ts`.
- Backend already seeds `anglais.images_et_mots` and `anglais.memoire_mot_image` in the jeu table (`src-tauri/src/storage/seed_games.rs`). No backend work expected unless the engine needs it.
- Settings already store per-student English themes (`anglais.themes`); backend list `ENGLISH_THEME_NAMES` has 10 codes: animaux, ecole, maison, outils, couleurs, nombres, nourriture, corps, vetements, famille. UI card: `src/components/SettingsEnglishCard.vue`.
- Voice: `src/helpers/readText.ts` (device voice). The English games need an English voice (en-CA/en-US fallback en); check how readText picks the language.
- No English game, no English word data, no image asset exists. `assets/images/` does not exist yet. `scripts/check-credits.mjs` checks `src/assets/fonts`, `assets/images`, `assets/audio` against the registry in `src/data/credits/`. CREDITS.md says OpenMoji is not used yet.

## Need (client-context C8, C14, C17)
Two English games with themes chosen in the settings, fun and rewarded on failure, easy for a 6-year-old (large targets, drag and tap-then-tap). Status of C8 is todo.

## Objective
Both games playable end to end on the existing engine (5 levels, 10 exercises, 7 of 10 to pass, bilan with explanations, crowns, failure reaction C9):
1. **Anglais · Images et mots** (code `anglais.images_et_mots`, mock 14): drag English words under the right image (or tap a word, then tap a drop zone). Images per exercise: 3 at level 1, 4 at levels 2-3, 5 at level 4, 6 at level 5. From level 3, 2 trap words (words that match no image) are added. Levels 1-3 show the error at the drop; levels 4-5 correct with "Vérifier". Theme chips (as in the mock) filter themes; the themes come from the student's settings.
2. **Anglais · Mémoire mot-image** (code `anglais.memoire_mot_image`, mock 15): pairs image + word: 3 pairs (level 1), 4, 5, 6 with the word spoken (level 4), 6 with the word only heard (level 5). An exercise passes if mistakes <= number of pairs. Board never stays blocked (same idea as the Mémoire des calculs decision).
3. Themes: all 10 codes (decision of the user for this step). Colors and numbers themes need no external image (drawn in CSS: color dots, digits and dots, as in the mock). The 8 other themes use OpenMoji images. Words with no OpenMoji image are replaced by another word, never by a non-open image.
4. OpenMoji SVG files (CC BY-SA 4.0) copied into the new folder `assets/images/openmoji/` (folder approved by the user), only the images used, named after the English word, with the licence file, and every file listed in the credit registry (`src/data/credits/`) and in `CREDITS.md` (source, author "OpenMoji contributors", licence, link). `node scripts/check-credits.mjs` must pass. Update the CREDITS note that says OpenMoji is not used. Show "Images : OpenMoji, licence CC BY-SA 4.0" as in the mocks, text from `src/locales`.
5. The English word data (word, theme, image file, French translation if needed) lives in one shared data folder under `src/data/` (e.g. `src/data/english/`), shared by both games, never inside one game folder.
6. The two games are registered in `gameRegistry.ts`, cards on the Anglais subject screen open them; the other games are untouched. Games hidden in the settings stay hidden.

Acceptance checks (a check counts only if its output was seen):
- `npm run build` passes; `node scripts/check-rules.mjs` passes; `node scripts/check-credits.mjs` passes; `node scripts/check-theme-colors.mjs` passes.
- `cargo check` only if Rust files change.
- Review lists as "Not verified" everything that needs the real app (drag, tap-then-tap, English voice, layout on small and large windows, reduced motion).

## Constraints
- Philosophy layers, one role per file, short files and small functions, no dead code, no abbreviated names; remove code the change makes unused.
- Open content only (CLAUDE.md): OpenMoji CC BY-SA 4.0 only; no NC content (ARASAAC forbidden); if a licence is unclear, stop and ask. Do not mix other emoji sets with OpenMoji.
- All UI text in French in `src/locales/` (split by domain, each file under 175 lines); English only for the English words and the theme chips; no hard-coded text in screens; a missing game text must raise an explicit error.
- Colors only through `src/theme/loumathTheme.ts`; no hexadecimal values elsewhere.
- Responsive from phone to large desktop (one column with large targets on small windows, more columns on large); drag and drop AND tap-then-tap for every draggable item; reduced motion respected.
- Failing must be fun and rewarded: reuse the C9 mechanism (shake, sound generated in code, advice read by voice, courage star, mistakes mini-game); levels 4-5 show no reaction. A game may supply its own advice via the `explainMistake` hook.
- Difficulty follows crowns through `src/helpers/crownDifficulty.ts` (single rule); no second rule.
- Validate in code (client and server) the values the database no longer checks (niveau 1-5, exercice_no 1-10) as C18 describes; do not weaken it.
- Do not implement ideas of your own (performance or teaching): report them as ideas instead.
- No new package. No new folder besides `assets/images/openmoji/` and the shared data folder under `src/data/` and one `src/games/<game>/` folder per game; any other new folder: NEEDS_INPUT.
- Confirmation before changing existing files other than: `gameRegistry.ts`, `src/locales/*`, `src/data/credits/*`, `CREDITS.md`. Report every other existing file touched.
- Never commit `client-context.md`, keys or `.env`.
