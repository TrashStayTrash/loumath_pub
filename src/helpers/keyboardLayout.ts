/** Rows of the on-screen keyboard (mock 27): plain letters first, then the accented letters, the hyphen, the space and the apostrophe. */
export const KEYBOARD_ROWS: readonly (readonly string[])[] = [
  [..."abcdefghij"],
  [..."klmnopqrst"],
  [..."uvwxyz", ..."éèêàç", "ô"],
  [..."âîïùûëœ", "-", " ", "'"],
];

export const KEYBOARD_LETTERS: readonly string[] = KEYBOARD_ROWS.flat();

/** Element id suffix of a key: the space and the apostrophe cannot be used as they are. */
export function keyIdOf(key: string): string {
  if (key === " ") return "space";
  if (key === "'") return "apostrophe";
  return key;
}
