# Brief loumath-oopsfix: the "hohooooo" sound is too short and too quiet, and the voice starts too early

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath
Read first: `CLAUDE.md`.

## Inventory
- `src/helpers/playGentleOops.ts`: Web Audio sound, 3 sine notes (two short, then one falling), total about 1.1 s, `PEAK_VOLUME = 0.15`, context closed after 1500 ms.
- `src/helpers/speakTip.ts`: speaks the tip with the device voice.
- `src/stores/failureReactionStore.ts` `reactToMistake`: calls `playGentleOops()` and `speakTip(tip)` at the same moment, so the voice covers the sound.

## Need (user, 2026-12-08)
The "hohooooo" is not long enough and not loud enough. It must be longer and louder. There must be a pause before the voice starts, otherwise the effect "hoo! hooooooo!" is barely audible.

## Objective
1. The sound lasts clearly longer (about 2 to 2.5 s in total: two short "ho" notes, then a long falling "hooooo") and is clearly louder (raise the peak volume, staying below clipping, for example 0.4 to 0.5 with the sine type kept or a softer overtone if it sounds thin; no distortion).
2. The voice starts only after the sound has ended plus a short pause (about 0.5 s). The sound helper must report its total duration from the same constants that schedule the notes (export the duration or return it, one source), and the store waits that duration plus the pause before calling `speakTip` (a timer cleared in `resetExercise`, so a new exercise or leaving the page cancels a pending voice; no timer left running). The context close delay must also follow the total duration (no separate magic 1500).
3. The shake and the visible written tip stay immediate. The retry star logic is unchanged.
4. The close of the audio context must not cut the sound; no new package; no sound file.

## Constraints
- Philosophy rules: one role per file, no abbreviated names, no magic values (named constants), no dead code, files under 175 lines. Do not edit files other than the three above unless the change needs it; do not touch `tauri.conf.json`.
- `npm run build` output must be seen. Say plainly that the sound and timing cannot be judged without playing: give the manual check (make an error in Compare at level 1: hear the long "ho-ho-hooooo", then a pause, then the voice).
