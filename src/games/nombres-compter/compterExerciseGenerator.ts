import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import type { RandomSource } from "../../helpers/shuffle";

export type CompterLayout = "line" | "groups" | "scattered" | "mixed" | "tens";
export type CompterKind = "star" | "heart";

const MINIMUM_COUNT = 1;
const CHOICE_COUNT = 4;
const MAX_CHOICE_ATTEMPTS = 50;
const GROUP_SIZE = 5;
const TEN = 10;
const MAXIMUM_OTHER_OBJECTS = 8;
/** Largest count to draw for effective levels 1 to 4 (plan: 10, 20, 20, 20). */
const MAXIMUM_COUNT_BY_LEVEL = [10, 20, 20, 20];
/** Level 5 (groups of 10): largest count 60, plus 20 for each extra step of the crown rule. */
const LEVEL_5_MAXIMUM_COUNT = 60;
const EXTRA_STEP_COUNT = 20;
const LAYOUT_BY_LEVEL: CompterLayout[] = ["line", "groups", "scattered", "mixed", "tens"];
const KINDS: CompterKind[] = ["star", "heart"];

function randomInteger(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + Math.floor(random() * (maximum - minimum + 1));
}

function drawChoices(count: number, random: RandomSource): number[] {
  const choices = new Set<number>([count]);
  const spread = count > TEN ? 3 : 2;
  for (let attempt = 0; attempt < MAX_CHOICE_ATTEMPTS && choices.size < CHOICE_COUNT; attempt++) {
    const candidate = count + randomInteger(-spread, spread, random);
    if (candidate >= MINIMUM_COUNT) choices.add(candidate);
  }
  let next = count + spread + 1;
  while (choices.size < CHOICE_COUNT) choices.add(next++);
  return [...choices].sort((first, second) => first - second);
}

function explain(layout: CompterLayout, count: number, kind: CompterKind): string {
  if (layout === "groups") return readText("compter.explanation.groups", { count, groups: Math.floor(count / GROUP_SIZE), rest: count % GROUP_SIZE });
  if (layout === "mixed") return readText(`compter.explanation.mixed.${kind}`, { count });
  if (layout === "tens") return readText("compter.explanation.tens", { count, tens: Math.floor(count / TEN), units: count % TEN });
  return readText("compter.explanation.simple", { count });
}

export function generateCompterExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const levelIndex = context.effectiveLevel - 1;
  const layout = LAYOUT_BY_LEVEL[levelIndex];
  const maximum = levelIndex < MAXIMUM_COUNT_BY_LEVEL.length
    ? Math.min(context.numberValue, MAXIMUM_COUNT_BY_LEVEL[levelIndex])
    : LEVEL_5_MAXIMUM_COUNT + EXTRA_STEP_COUNT * context.extraSteps;
  const count = randomInteger(MINIMUM_COUNT, Math.max(maximum, MINIMUM_COUNT + 1), random);
  const kind = layout === "mixed" ? KINDS[randomInteger(0, KINDS.length - 1, random)] : "star";
  const otherCount = layout === "mixed" ? randomInteger(MINIMUM_COUNT, MAXIMUM_OTHER_OBJECTS, random) : 0;
  return {
    statement: { count, kind, otherCount, layout, choices: drawChoices(count, random) },
    rightAnswer: String(count),
    explanation: explain(layout, count, kind),
  };
}
