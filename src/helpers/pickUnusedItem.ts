import type { RandomSource } from "./shuffle";

/**
 * Picks the item of an exercise without repeating inside one run of a level.
 * usedItemKeys lists the keys of the exercises already accepted in this run, in order
 * (context.usedItemKeys). Items are used in rounds of pool size: a new round starts
 * only when every item was used, and its first item is never the last one used.
 * The generator must put keyOf(item) in GeneratedExercise.itemKey.
 * listUnusedItems gives the items still allowed, for games that draw a group first.
 */
export function listUnusedItems<Item>(
  pool: readonly Item[],
  keyOf: (item: Item) => string,
  usedItemKeys: readonly string[],
): Item[] {
  if (pool.length === 0) throw new Error("Liste vide pour le tirage sans répétition.");
  const roundStart = usedItemKeys.length - (usedItemKeys.length % new Set(pool.map(keyOf)).size);
  const usedInRound = usedItemKeys.slice(roundStart);
  const lastKey = usedItemKeys[usedItemKeys.length - 1];
  const candidates = pool.filter((item) => !usedInRound.includes(keyOf(item)));
  const withoutLast = candidates.filter((item) => keyOf(item) !== lastKey);
  return withoutLast.length > 0 ? withoutLast : candidates.length > 0 ? candidates : [...pool];
}

export function pickUnusedItem<Item>(
  pool: readonly Item[],
  keyOf: (item: Item) => string,
  usedItemKeys: readonly string[],
  random: RandomSource = Math.random,
): Item {
  const chosen = listUnusedItems(pool, keyOf, usedItemKeys);
  const picked = chosen[Math.floor(random() * chosen.length)];
  if (picked === undefined) throw new Error("Tirage sans répétition impossible.");
  return picked;
}
