# Brief loumath-dragfix: mouse drag and drop does not work on the PC in any game

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`, `client-context.md`. Sub-agents do not inherit context: give these paths to every worker.

## Inventory
- Games with HTML5 drag and drop (native `draggable`, `@dragstart`, `@dragover.prevent`, `@drop.prevent`, `@dragend`): `src/games/nombres-ordre/OrdreGame.vue` (cards swap), `src/games/nombres-plus-petit-grand/PlusPetitGrandGame.vue` (cards to piles; 175 lines, the limit: do not add lines there without moving code out). Tap-then-tap works in both. The Compare and Compter games have no drag.
- `src-tauri/tauri.conf.json` has one window (`title`, `width`, `height`) and no `dragDropEnabled` key. In Tauri 2 on Windows, the default `dragDropEnabled: true` makes the native file-drop handler capture drag events, so HTML5 drag and drop does not reach the page (known behaviour). Neither game handler sets anything on `event.dataTransfer`.

## Need
Client-context C15 / CLAUDE.md: on desktop the mouse and drag and drop must work; every draggable item also works tap-then-tap. The user reports: mouse drag and drop does not work on the PC in any game that allows it.

## Objective (testable)
1. Confirm the root cause by reading (Tauri version in `src-tauri/Cargo.toml`, the window config, the two components). Hypothesis: `dragDropEnabled` must be `false` on the window. If the reading shows another cause, say so and fix that one.
2. Fix it with the smallest change: set `dragDropEnabled` to `false` in the window of `src-tauri/tauri.conf.json` (this app takes no file drops; check with Grep that nothing uses the file-drop event), and, only if needed for the WebView2 engine, `dataTransfer.setData` plus `effectAllowed` in the two `dragstart` handlers through ONE shared helper file in `src/helpers/` (not duplicated; PlusPetitGrandGame.vue must stay at 175 lines or fewer).
3. Tap-then-tap must still work; nothing else changes.
4. Report honestly that the drag itself can only be proved by playing in the app (`npm run tauri dev`): the worker cannot run it. Give the user the exact manual check: Mets en ordre, drag one card onto another and see them swap; Plus petit ou plus grand, drag a card onto a pile.

## Constraints
- Changing `tauri.conf.json` is a change to an existing file: state the reason in the result. No new package, no new folder.
- One role per file, no abbreviated names, no dead code, files under 175 lines.
- `npm run build` output must be seen if any `.ts` or `.vue` file is touched; a check counts only if its output was seen. `node scripts/check-rules.mjs` may not exist.
