/** Characters of a dictated phrase that are not letters: levels 1 to 3 place them automatically. */
export const SPACE_CHARACTER = " ";
export const APOSTROPHE_CHARACTER = "'";

export function isFixedCharacter(character: string): boolean {
  return character === SPACE_CHARACTER || character === APOSTROPHE_CHARACTER;
}

/** The letters of a word or phrase, without spaces and apostrophes (the hyphen still counts, as before). */
export function dictationLetters(word: string): string[] {
  return [...word].filter((character) => !isFixedCharacter(character));
}

/** Appends one character, then, when asked, the fixed characters that follow it in the expected word. */
export function appendCharacter(typed: readonly string[], character: string, expected: readonly string[], placeFixed: boolean): string[] {
  const next = [...typed, character];
  while (placeFixed && next.length < expected.length && isFixedCharacter(expected[next.length])) {
    next.push(expected[next.length]);
  }
  return next;
}

/** Removes the last character, and, when the fixed characters are automatic, the ones that were placed after the last letter. */
export function eraseCharacter(typed: readonly string[], placeFixed: boolean): string[] {
  const next = typed.slice(0, -1);
  while (placeFixed && next.length > 0 && isFixedCharacter(next[next.length - 1])) next.pop();
  return next;
}

/** Starts an answer: when the word begins with a fixed character, the automatic levels place it. */
export function initialAnswer(expected: readonly string[], placeFixed: boolean): string[] {
  const start: string[] = [];
  while (placeFixed && start.length < expected.length && isFixedCharacter(expected[start.length])) {
    start.push(expected[start.length]);
  }
  return start;
}
