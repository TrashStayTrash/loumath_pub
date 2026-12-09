# Review loumath-oopsfix

## Files reviewed
- src/helpers/playGentleOops.ts (helpers, edited)
- src/stores/failureReactionStore.ts (stores, edited)

## What respects the rules
- Duration is exported from the same note constants that schedule them; the context close follows it (the 1500 magic value is gone).
- The voice is delayed by duration plus 500 ms; the timer is cleared in resetExercise (and resetSeries through it), and also at a new mistake.
- Shake and the written tip stay immediate; the retry star logic is unchanged.
- Named constants, files under 175 lines, no new package, no sound file. `npm run build` passed (seen by the worker).

## What does not respect the rules
- Nothing found.

## Not verified
- Sound quality, loudness and timing: they cannot be judged without playing. Manual check: make an error in Compare at level 1 and listen for "ho-ho-hooooo", then a pause, then the voice.
- `node scripts/check-rules.mjs`: not run (the script does not exist).

## Process
- No worker stop and no DB-NEED.
- The worker also cancels a pending voice at a second quick mistake (small addition, useful).

## Summary of actions
- Play the manual check above (no confirmation needed for code).
