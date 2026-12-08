# Review loumath-c19 (C20 texts out of code, C19 updater with consent)

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src/locales/fr.ts | locales (new folder, approved by the user) | T1, U2, U6 |
| src/helpers/readText.ts | helpers | T1 |
| src/views/HomeView.vue, SubjectView.vue | views | T1 |
| src/components/GameCard.vue, LevelDots.vue, SubjectHeader.vue | components | T1 |
| src/views/SettingsView.vue | views | U2, U7 |
| src/components/UpdateCard.vue | components | U2, U6 |
| src/stores/updateStore.ts | stores | U3, U7 (new store, one domain) |
| src/types/update.ts | types | U3, U7 |
| src/router/index.ts | router | U2 (/parametres route) |
| src-tauri/src/lib.rs | backend root | B1 (outside the forge block) |
| src-tauri/capabilities/default.json | config | B1 (updater:default) |
| src/api/update.ts, src-tauri/src/updater/* | api, updater | already existed, unchanged |

Removed: src/helpers/gameCatalogue.ts (deleted, names now only from jeu.nom), UpdateCard placeholders, UpdateStatus type, and the change-1 pieces (UpdateDialog.vue, UpdatePageStatus.vue and their keys and types).

## What respects the rules
- Grep for French characters and sentences in .vue and .ts outside fr.ts found only fr.ts and a generated file (src/types/generated/entity.ts): output seen.
- readText.ts uses typed keys, so a missing key is a compile error.
- No hex color in .vue (grep: no matches). `invoke` only in src/api/.
- Grep found no leftover use of gameCatalogue, UpdateDialog, UpdatePageStatus or UpdateStatus.
- lib.rs registers `mod updater`, `tauri_plugin_updater` (desktop only), `PendingUpdate` and the 4 commands (grep seen). `check_for_update` is called only from `updateStore.check`, which the card button triggers; `onMounted` exists only in HomeView and loads the games, so no check at startup or page open.
- Consent is held in memory only. After the review it is also reset when the user leaves /parametres (`resetOnLeave`).
- `npm run build` passed (worker outputs seen in results).
- `cargo check` and `cargo clippy` ran (B1): warnings only in older generated code (27 under clippy), none in lib.rs or updater/.

## What does not respect the rules and what to do
- Mobile: `mod updater` and the 4 handler entries in lib.rs are not gated by `cfg(not(any(target_os = "android", target_os = "ios")))`, while the plugin is. An Android or iOS build would fail to compile. Out of scope now; plan a follow-up before mobile.
- `readGameDescription` returns an empty string for a `jeu.code` without text, a runtime case the compiler cannot catch. Also the keys `game.finished` and `game.level` share the `game.` prefix with the game codes. Suggest a follow-up if this matters.
- 27 clippy warnings in generated code (not edited): `DB-NEED: regeneration` if the user wants them fixed.
- Settings page style: it does not reproduce the mock's white cards, full header or the "Crédits et licences" link (credits page is out of scope).

## Not verified
- `node scripts/check-rules.mjs`: the script does not exist, so file-size limits (175 lines) were not checked by tool.
- The real check, download, progress and restart (need a published newer release and a running app).
- Visual match of the settings page against mock 0, and of screens 1, 1b-1e after the texts change; the app was not launched.
- The final `npm run build` after the last U7 fix was reported passed by the worker; I did not rerun it myself.

## Process
- Two user course changes during the run. Change 1 (check on page open, consent in a dialog, Law 25 risk: IP sent to GitHub before consent) was planned as U4 and U5. U4 was built; U5 was stopped before editing anything. Change 2 cancelled change 1: U6 and U7 restored the original brief.md flow and removed the change-1 files. The Law 25 risk of change 1 does not apply to the final result. Wasted work: U4. Avoidance: confirm the update flow with the user before planning the UI tasks.
- U3 had already built the brief.md flow; U4 then replaced it and U6 rebuilt it, so U2/U3 were partly redone.
- U7 was sent back once for the consent staying ticked after leaving the page.
- No DB-NEED, no db-agent task (no schema change). No worker FAIL.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Gate `mod updater` and its handlers for mobile before any Android or iOS build | yes |
| Decide whether `readGameDescription` empty fallback should become an explicit error | yes |
| Compare /parametres and screens 1, 1b-1e visually with the mocks | yes |
| Publish a newer release to test the real update flow | yes |
