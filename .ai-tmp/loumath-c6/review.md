# Review loumath-c6

## Files reviewed (file, layer, origin)
- src/helpers/arithmeticHelper.ts, readAloud.ts, storyBuilder.ts, storyExercise.ts: helpers (T1, T3, T4)
- src/components/NumericAnswerInput.vue, ArithmeticGame.vue, ArithmeticEquation.vue, StoryCard.vue, SignBoard.vue, StoryProblemGame.vue: components (T1, T3, T4)
- src/games/nombres-additions, nombres-soustractions, nombres-problemes-addition, nombres-problemes-soustraction (thin wrapper + definition + generator): game folders (T2 to T5)
- src/locales/frAdditions.ts, frSoustractions.ts, frStory.ts, frStoryTemplates.ts, frStoryWords.ts, fr.ts, src/games/gameRegistry.ts: texts and registry
- Details in results/T1..T5.json.

## What respects the rules
- Four games registered, one folder each, no other new folder. Codes match the seed rows (nombres.<code>).
- Shared arithmetic code lives in one helper; Additions and Soustractions share one UI; Story games share one UI (no copies).
- Per workers' reports, all files are under 175 lines (largest 141). Grep found no hex colour in the new shared components and no leftover reference to the deleted AdditionsEquation or the renamed key.
- npm run build and check-theme-colors.mjs: workers showed passing outputs for each task (I did not rerun them).
- Read-aloud is separate from the "Voix du conseil" setting; the text stays visible without a French voice.

## What does not respect the rules and what to do
- Nothing found. The new arithmetic exports are all used (Grep).

## Not verified
- scripts/check-rules.mjs does not exist: not run.
- No play-through: drag and tap-then-tap of the sign, read-aloud (including the auto-read at level 1, which the webview may block without a user gesture), responsive layout, reduced motion, match with mocks 7 to 10, keyboard focus after a wrong typed answer, and the Additions refactor after the T3 extraction.
- "Never the same exercise twice in a row" relies on the engine and was not verified for these games.
- I did not rerun the build myself.

## Process
- No DB-NEED and no worker stop. Step 2 of the architect rule (style/logic split) was not applied: no screen is new and no backend task exists, so each game is one task.

## Summary of actions (action, needs confirmation)
- Confirm: Additions level 5 missing number is typed (table does not say). Yes, needs confirmation.
- Confirm: written-problem games use two steps (sign, then choose answer) at levels 3 to 5, and level 5 uses the same range as level 4. Yes.
- Confirm: 30 percent of addition stories at level 5 of Problèmes de soustraction (figure chosen by the worker). Yes.
- Play-test all four games on desktop and a touch device. No.
