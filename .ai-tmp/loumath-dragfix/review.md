# Review loumath-dragfix

## Files reviewed
| File | Layer | Origin |
|---|---|---|
| src-tauri/tauri.conf.json | config (existing file) | modified by T1 |

## What respects the rules
- One key added to the single window: `"dragDropEnabled": false` (seen in the file). Nothing else changed, no .vue/.ts touched, no new package or folder.
- Reason: Tauri 2.13.0 (Cargo.toml) on Windows defaults to `dragDropEnabled: true`, so the native file-drop handler captures drag events before the page gets them. A Grep found no `onDragDropEvent`, `DragDrop` or `tauri://drag` in the project, so the app takes no file drops.
- No dead code created. Tap-then-tap code is untouched.

## What does not respect the rules
Nothing found.

## Not verified
- The drag itself: it can only be proved by playing in the app. The worker did not run the app.
- `cargo check`: not run (config-only change, worker had no Bash). `npm run build`: not needed (no .ts/.vue touched). `check-rules.mjs`: not run.
- The WebView2 `dataTransfer.setData` helper was not added. It is needed only if drag still fails after the fix.

## Process
No worker stop that was not an error.

## Manual check (npm run tauri dev, restart the app: the window config is read at launch)
1. Mets en ordre: drag one card onto another; the two cards swap.
2. Plus petit ou plus grand: drag a card onto a pile; it is placed there.
3. Tap-then-tap still works in both games.
If drag still fails, the next step is `dataTransfer.setData` and `effectAllowed` in the two dragstart handlers through one shared helper in `src/helpers/`.

## Summary of actions
| Action | Needs confirmation |
|---|---|
| Play the two games in `npm run tauri dev` and report the result | yes (by the user) |
