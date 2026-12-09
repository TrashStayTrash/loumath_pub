# Change 1 (C8 cleanup, user decision)

Project root: C:/Users/naqui/OneDrive/Bureau/Lou/loumath. Same rules as brief.md.

## Need
1. English theme codes must exist in ONE place on the frontend. Today: `ENGLISH_THEME_CODES` in `src/data/english/englishTypes.ts` and `englishThemeCodes` in `src/helpers/settingsOptions.ts` (used by `src/components/SettingsEnglishCard.vue`). Keep only one (the data one is the natural source), update every user, remove the duplicate. Also check the same list is not repeated elsewhere in `src/` (types, locale keys, defaults). The Rust list `ENGLISH_THEME_NAMES` (src-tauri/src/settings/setting_rules.rs) and `DEFAULT_ENGLISH_THEMES` cannot be shared with TypeScript: leave them, but state in the result that the backend keeps its own validation list and that a test or check could compare both (idea only, do not build).
2. `shuffle` and `RandomSource` used by the memory English game are imported from another game's folder (`src/games/nombres-memoire-calculs/memoireDeck.ts`). A game must never import from another game's folder. Move the shared part (shuffle, RandomSource, and anything else both memory games use) into ONE shared file in an existing shared folder (`src/helpers/` unless the architect finds a better existing one; no new folder without NEED_INPUT). Update both games and any other game that has its own copy of a shuffle (Grep `shuffle` in src/). Remove the code that becomes unused.

## Acceptance
- Grep shows one definition of the theme codes list and one definition of shuffle, and no import between game folders (Grep `from "\.\./(nombres|lettres|mots|anglais)-` in src/games is empty).
- `npm run build`, `node scripts/check-credits.mjs`, `node scripts/check-theme-colors.mjs` run and their outputs seen. No behaviour change.
- Append a "Change 1" section to review.md: files touched, what was removed, what is not verified (real app).
