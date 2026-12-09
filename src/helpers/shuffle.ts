export type RandomSource = () => number;

/** Returns a shuffled copy; the given list is never changed. */
export function shuffle<Item>(items: Item[], random: RandomSource = Math.random): Item[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}
