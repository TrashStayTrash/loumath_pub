import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { ALPHABET, letterAt, lookAlikesOf } from "../../helpers/alphabet";
import { pickUnusedItem } from "../../helpers/pickUnusedItem";
import { lastLetterIndex, lettersUpTo, showLetter } from "../../helpers/lettersRange";
import { shuffle,type RandomSource } from "../../helpers/shuffle";

const SINGLE_OFFSETS = [-1, 1];
const DOUBLE_OFFSETS = [-2, -1, 1, 2];
const FIRST_LEVEL_WITH_WIDE_ALPHABET = 2;
const WHOLE_ALPHABET_LEVEL = 3;
const LOOK_ALIKE_LEVEL = 4;
const DOUBLE_LEVEL = 5;
const LEVEL_ONE_LAST_INDEX = 5;
const LEVEL_TWO_LAST_INDEX = 12;
const FAR_DISTANCE = 3;
const NEIGHBOUR_DISTANCES = [2, 3];
const CARD_COUNT_BY_LEVEL: Record<number, number> = { 1: 5, 2: 6, 3: 6, 4: 6, 5: 8 };

function levelLastIndex(effectiveLevel: number): number {
  if (effectiveLevel < FIRST_LEVEL_WITH_WIDE_ALPHABET) return LEVEL_ONE_LAST_INDEX;
  if (effectiveLevel < WHOLE_ALPHABET_LEVEL) return LEVEL_TWO_LAST_INDEX;
  return ALPHABET.length - 1;
}

/** Letters that look like the right ones, most tempting first, by effective level. */
function trapsFor(centerIndex: number, effectiveLevel: number, lastIndex: number, random: RandomSource): string[] {
  const center = letterAt(centerIndex);
  const rightLetters = [center, ...SINGLE_OFFSETS.map((offset) => letterAt(centerIndex + offset))];
  const pool = lettersUpTo(lastIndex);
  const near = NEIGHBOUR_DISTANCES.flatMap((distance) => [ALPHABET[centerIndex - distance], ALPHABET[centerIndex + distance]]);
  const nearInPool = near.filter((letter): letter is string => letter !== undefined && pool.includes(letter));
  const far = pool.filter((letter) => Math.abs(pool.indexOf(letter) - centerIndex) >= FAR_DISTANCE);
  let ordered: string[];
  if (effectiveLevel >= LOOK_ALIKE_LEVEL) ordered = [...shuffle(rightLetters.flatMap(lookAlikesOf).filter((letter) => pool.includes(letter)), random), ...shuffle(nearInPool, random)];
  else if (effectiveLevel >= WHOLE_ALPHABET_LEVEL) ordered = shuffle(nearInPool, random);
  else ordered = [];
  return [...ordered, ...shuffle(far, random), ...shuffle(pool, random)];
}

export function generateAvantApresLettresExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const offsets = effectiveLevel >= DOUBLE_LEVEL ? DOUBLE_OFFSETS : SINGLE_OFFSETS;
  const reach = Math.max(...offsets);
  const lastIndex = lastLetterIndex(context.lettersUsed, CARD_COUNT_BY_LEVEL[effectiveLevel], levelLastIndex(effectiveLevel));
  const centerIndexes = Array.from({ length: lastIndex - 2 * reach + 1 }, (_unused, position) => reach + position);
  const centerIndex = pickUnusedItem(centerIndexes, (index) => letterAt(index), context.usedItemKeys, random);
  const center = letterAt(centerIndex);
  const rightLetters = offsets.map((offset) => letterAt(centerIndex + offset));
  const cards = [...rightLetters];
  for (const trap of trapsFor(centerIndex, effectiveLevel, lastIndex, random)) {
    const isNew = trap !== center && !cards.includes(trap);
    if (isNew && cards.length < CARD_COUNT_BY_LEVEL[effectiveLevel]) cards.push(trap);
  }
  const shownByLetter = new Map([center, ...cards].map((letter) => [letter, showLetter(letter, context.lettersCase, random)]));
  const display = (letter: string) => shownByLetter.get(letter) ?? letter;
  const explanationKey = effectiveLevel >= DOUBLE_LEVEL ? "lettresAvantApres.explanationDouble" : "lettresAvantApres.explanation";
  const shown = rightLetters.map(display);
  const values = Object.fromEntries(shown.map((letter, index) => [`letter${index + 1}`, letter]));
  return {
    itemKey: center,
    statement: { center: display(center), cards: shuffle(cards, random).map(display), offsets },
    rightAnswer: shown.join(","),
    explanation: readText(explanationKey, { center: display(center), ...values }),
  };
}
