export type RandomSource = () => number;

export const ALPHABET = [..."abcdefghijklmnopqrstuvwxyz"];

/** Letters that are easy to mix up when reading (plan level 4: b, d, p, q and friends). */
const LOOK_ALIKES: Record<string, string[]> = {
  b: ["d", "p", "q"],
  d: ["b", "p", "q"],
  p: ["b", "d", "q"],
  q: ["b", "d", "p"],
  m: ["n", "w"],
  n: ["m", "u"],
  u: ["n", "v"],
  v: ["u", "w"],
  w: ["v", "m"],
};

export function lookAlikesOf(letter: string): string[] {
  return LOOK_ALIKES[letter] ?? [];
}

export function shuffleLetters(letters: string[], random: RandomSource): string[] {
  const result = [...letters];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** Letter at an index of the alphabet, or throws when the index is outside it. */
export function letterAt(index: number): string {
  const letter = ALPHABET[index];
  if (letter === undefined) throw new Error(`Aucune lettre à la position ${index} de l’alphabet.`);
  return letter;
}
