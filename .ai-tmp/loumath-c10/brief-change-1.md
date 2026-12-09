# Change 1 for loumath-c10 (confirmed by the user)

Project root (absolute): C:/Users/naqui/OneDrive/Bureau/Lou/loumath

User decisions:
- Dots only at effective level 1: confirmed, nothing to change.
- Difficulty must keep rising with crowns past effective level 5, with NO cap for now.

Rule to implement (one place, `src/helpers/crownDifficulty.ts`, update its documented table):
- `extraSteps = max(0, level + crownCount - 5)` (steps past the hardest plan level). Effective level stays min(5, level + crownCount) for the plan traits.
- Compter: largest count = 60 + 20 x extraSteps (the 60 comes from plan level 5; 20 is the step the user accepted). Replace the fixed cap logic accordingly.
- Compare, Mets en ordre, Plus petit ou plus grand: N = number_levels[4] x (1 + extraSteps) (the level 5 value of the student settings, grown by that value at each extra step). Expose it through the existing numberValue given to generators, so no generator duplicates the formula.
- No cap. Check that large N never breaks a generator (card count, choices, layout, loops) and never makes a level impossible; if something breaks, stop with NEEDS_INPUT.
- Texts, aids and displayed level unchanged. Remove any code this makes unused. Keep files under 175 lines (PlusPetitGrandGame.vue is at 175: do not add to it).
- Report the final table and every check actually run (cargo/npm outputs seen).
