import { storyNames, storyObjects, type StoryObject } from "../locales/frStoryWords";
import type { TextKey } from "../locales/fr";
import type { RandomSource } from "./shuffle";
import { randomInteger, type ArithmeticOperator } from "./arithmeticHelper";
import { readText } from "./readText";

const TEMPLATE_COUNT = 4;

function pick<Item>(items: readonly Item[], random: RandomSource): Item {
  return items[randomInteger(0, items.length - 1, random)];
}

/** "1 bille" or "4 billes". */
export function countObjects(count: number, object: StoryObject): string {
  return `${count} ${count === 1 ? object.singular : object.plural}`;
}

/**
 * Builds a short story from a template, a name and an object. For a subtraction the story always starts with
 * the larger number (first) and removes the smaller (second), so the result is never negative.
 */
export function buildStory(operation: ArithmeticOperator, first: number, second: number, random: RandomSource): string {
  if (operation === "subtract" && second >= first) {
    throw new Error(`A subtraction story needs a first number larger than the second: ${first}, ${second}`);
  }
  const object = pick(storyObjects, random);
  const template = `story.${operation}.${randomInteger(1, TEMPLATE_COUNT, random)}` as TextKey;
  return readText(template, {
    name: pick(storyNames, random),
    firstObjects: countObjects(first, object),
    first,
    secondObjects: countObjects(second, object),
    second,
    objects: object.plural,
  });
}
