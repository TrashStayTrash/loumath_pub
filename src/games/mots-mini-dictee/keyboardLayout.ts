/** Rows of the on-screen keyboard (mock 27): plain letters first, then the accented letters. */
export const KEYBOARD_ROWS: readonly (readonly string[])[] = [
  [..."abcdefghij"],
  [..."klmnopqrst"],
  [..."uvwxyz", ..."éèêàç", "ô"],
  [..."âîïùûëœ"],
];

export const KEYBOARD_LETTERS: readonly string[] = KEYBOARD_ROWS.flat();
