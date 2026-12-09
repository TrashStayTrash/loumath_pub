# Review C7 (gate + 4 games: avant et après, lettre manquante, ordre alphabétique, lettres manquantes)

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src-tauri/src/storage/seed_games.rs | backend storage | T2 (row lettres.lettre_manquante, 27 games) |
| app-informations.md (line 139: 27 jeux) | doc | architect, on user decision |
| src/games/mots-ordre-alphabetique/mots1..6.ts, wordsByYear.ts | content data + helper | T1 |
| src/games/lettres-avant-apres/* (alphabet.ts, generator, definition, Game.vue), src/locales/frLettresAvantApres.ts | games, texts | T3 |
| src/games/lettres-lettre-manquante/* , src/locales/frLettreManquante.ts | games, texts | T4 |
| src/games/mots-ordre-alphabetique/{wordPool,wordSelection,orderingExerciseGenerator,definition}.ts, MotsOrdreAlphabetiqueGame.vue, src/locales/frMotsOrdreAlphabetique.ts | games, texts | T5 |
| src/types/game.ts (GeneratorContext + wordListYears, wordsPerLevel), src/stores/gameEngineStore.ts (reads settings at series start) | types, store | T5 |
| src/games/mots-lettres-manquantes/* , src/locales/frMotsLettresManquantes.ts | games, texts | T6 |
| src/games/gameRegistry.ts, src/locales/fr.ts | registry, texts | T3 to T6 |

## What respects the rules
- Each game in its own folder, registered, texts in its own locale file registered in fr.ts, no new folder or package.
- Difficulty through effectiveLevel only; loops bounded; explicit French errors when the word list is too small or none is chosen.
- Word years come from the existing student setting word_list_years (one source), no second source.
- Build and theme check outputs for T5 and T6 were pasted by the workers (build "built in", theme "OK ... no hex outside the theme file"). T3 and T4 reported the same.
- No removals were needed; Grep found all alphabet.ts exports used.

## What does not respect the rules and what to do
- Open-content rule: the Ministère liste orthographique (mots1..6.ts, about 2,400 words) is NOT openly licensed: "droits réservés du gouvernement du Québec, autorisation préalable à demander (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion". Used by explicit user decision as an exception. Each file states the source, link, date 2026-12-08 and status. Credits: the project has no credits page or CREDITS.md yet, so the record must be added in C14/C17 as an explicit exception. Do not distribute before obtaining authorisation.
- Word data was extracted automatically from a two-column PDF table and never checked by hand: stray tokens, feminine/plural variants and wrong splits are possible. Someone must read the six lists.
- gameEngineStore.ts is at exactly 175 lines (limit) after T5; any further growth needs a split. Not checked: its state-field count (limit 8).
- T6 imports shared word helpers from the mots-ordre-alphabetique folder: a cross-game dependency; moving them to a shared place needs a user decision on the folder.
- wordsUpToYear in wordsByYear.ts is exported but only used inside that file: minor, can be made private.
- scripts/check-rules.mjs does not exist, so the limits were not checked by script. The 175-line limit was only confirmed by worker reports (T6 Game.vue 174 lines).

## Not verified
- No game was played: drag, tap-then-tap, layout at each width, reading aloud, French voice for letters and words, reduced motion.
- T3 and T4 build/theme outputs not seen by me (worker reports only); T5 and T6 outputs shown by workers.
- T2: cargo check and clippy finished with warnings only; check-rules.mjs absent.
- Content: the sound lists for level 1 and 2 of Lettres manquantes, the distractors, the 11-letter max and 6-letter min are worker choices; syllable and wording quality unreviewed. Level 4 and 5 explanations of Ordre alphabétique may read "S, S" aloud.
- Ordre alphabétique uses both directions at levels 3 to 5 (worker decision); "never same twice in a row" is left to the engine rule (exerciseRepeatRule.ts).
- The mock chip "Liste orthographique · 1re et 2e année" and the A-Z toggle are not shown as interactive; no tap-only vs drag mock for Lettre manquante (tap only).

## Process
- T1 first stopped with NEEDS_INPUT (licence), resolved by the user's decision. Next plan: run the licence check before the brief, or alone first.
- T5 changed the engine store and GeneratorContext (not foreseen in the plan). Next plan: add a task for the shared settings in the context before word games.
- Planning miss: lettres.lettre_manquante was absent from the seed; handled by T2 with no stop.

## Change 1 (T7 to T13): shared folders, store split, 5 more games
Files: src/data/words/ (mots1..6.ts, wordsByYear.ts, nounsWithGender.ts), src/data/letters/mysterySoundWords.ts, src/data/syllables/syllableWords.ts, src/data/sentences/shortSentences.ts, src/data/README.md; src/helpers/{alphabet,answerOutcome,loadWordSettings}.ts; src/stores/gameEngineStore.ts (175 to 171 lines, 6 state refs, under 8); games lettres-son-mystere (T9), mots-syllabes (T10), mots-phrase-melangee (T11), mots-un-ou-une (T12), mots-mini-dictee (T13) with locales frSonMystere, frSyllabes, frPhraseMelangee, frUnOuUne, frMiniDictee registered in fr.ts.
Respects: Grep for imports between game folders found none (my own check); T7 moved shared items (wordsUpToYear made local); the earlier build failure (CreditsView.vue of run c14) is gone, builds passed in T9 to T13; theme check outputs seen in full for T7 (as reported) and T9 to T13; full build output seen only for T11.
Does not respect / to do:
- The engine guarantees "never same exercise twice in a row" (isSameAsPrevious); no generator does it itself. With small lists (8 three-word sentences, 13 two-syllable words) repeats of the same pool entry are frequent.
- Not played: none of the 9 games; touch, layout, voice (syllabes, son mystère, dictée) untested. Full build text not pasted by T9, T10, T12, T13 (tail reported). scripts/check-rules.mjs does not exist. T3/T4 build was not rerun separately; later builds cover them.
- Mini-dictée has no drag (typed keyboard, as the mock): confirm. Phrase mélangée accepts only the written order although another order may be valid.
- Word lists (ministry) still copyright-restricted and unproofread; hint wording in dictée and level rules (silent endings, accents) are worker choices.
- Level 5 of Son mystère mixes [in]/[an] spellings that may be ambiguous; sound-word pieces keep accents oddly ("gât", "vél"): check.
- Dependency: Un ou une level 2 ignores the student word_list_years setting (plan fixes years).
User must proofread: src/data/letters/mysterySoundWords.ts (sound and spelling words), src/data/syllables/syllableWords.ts (24 splits; e.g. "ba-na-ne" with a final "e" syllable), src/data/sentences/shortSentences.ts (28 sentences; no space before ? and !), src/data/words/nounsWithGender.ts (gender of about 70 nouns), frMiniDictee.ts texts, and the six ministry lists.
Process: T7 also did the engine store split (T8 not needed separately). Planning miss: the store needing a split and the shared helper moves should have been planned before the word games.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Ask droitdauteur@mcc.gouv.qc.ca for authorisation before any release; add the credits exception (C14/C17) | yes |
| Read and clean the six word lists | yes |
| Play-test the four games | yes |
| Decide a shared home for the word helpers and whether to split gameEngineStore.ts | yes |
| Next run: son mystère, syllabes, phrase mélangée, un ou une, mini-dictée | yes |
