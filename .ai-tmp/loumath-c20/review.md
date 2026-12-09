# Review C20 + C22

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src/helpers/readText.ts | helpers | K1: readGameDescription throws, naming the code and key |
| src/locales/fr.ts | locales | K1: added game.lettres.lettre_manquante (proposal) |
| app-informations.md | reference | K1: line 203 cell (Mini-dictée / Niveau 5) now "Mots longs (7 à 12 lettres) ou avec accent" |
| K2 | none | No file touched: sweep found no hard-coded interface text |

## What respects the rules
- readGameDescription throws on an unknown code (seen in readText.ts line 25). Its only caller, SubjectView.vue, has no try/catch, so the error is visible.
- All 27 seed codes (seed_games.rs) have a game.<code> key. Before K1 only lettres.lettre_manquante was missing.
- The six files named in the brief (ArithmeticGame, CreditsHeader, NumericAnswerInput, SettingsHeader, SettingsStudentsSection, HeureGame) read their texts through readText. I spot-checked HeureGame and SettingsStudentsSection.
- No new package, no new folder, no locale file over 175 lines created.
- Remaining `?? ""` and `|| ""` fallbacks are optional data (first name, version, explanation, game name), not missing texts.
- Remaining literals, none of them interface text:
  - the "Lou" and "Math" brand spans
  - developer-only `throw new Error` messages
  - accent and letter data in letterTiles.ts, keyboardLayout.ts and wordPool.ts

## What does not respect the rules and what to do
- Needs your decision: the description "Trouver la lettre qui manque" for lettres.lettre_manquante is an architect proposal. Confirm or change it.

## Not verified
- scripts/check-rules.mjs does not exist, so it did not run.
- The K2 sweep used grep patterns (text between tags, attributes, quoted script strings), not a line-by-line read of every file.
- The real app: whether each screen looks and reads as before, and the error path of readGameDescription at run time.
- Passed with output seen (K2 report): npm run build (chunk-size warning only), check-credits.mjs (0 failures, 1 warning for the known Ministry word-list exception), check-theme-colors.mjs.

## Process
- No DB-NEED or other worker stop. The brief's "known" hard-coded spots had already been moved to locales, so K2 was a verification pass only.
- Idea, not done: an automatic script that fails on hard-coded text in screen code.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Confirm the text for game.lettres.lettre_manquante | Yes |
| Real-app check of the Lettres screen and the other changed screens | Yes |
