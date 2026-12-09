import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { ALPHABET, letterAt } from "../../helpers/alphabet";
import { lastLetterIndex, lettersUpTo, showLetter } from "../../helpers/lettersRange";
import { shuffle, type RandomSource } from "../../helpers/shuffle";

const SEQUENCE_LENGTH = 5;
const EASY_LAST_START_INDEX = 5;
const TWO_GAPS_LEVEL = 2;
const REVERSED_LEVEL = 3;
const HEARD_LEVEL = 5;
const EXTRA_CHOICES = 3;
const REVERSE_PROBABILITY = 0.5;

function levelLastIndex(effectiveLevel: number): number {
  return effectiveLevel < TWO_GAPS_LEVEL ? EASY_LAST_START_INDEX + SEQUENCE_LENGTH - 1 : ALPHABET.length - 1;
}

function gapCountFor(effectiveLevel: number): number {
  return effectiveLevel === TWO_GAPS_LEVEL || effectiveLevel === REVERSED_LEVEL ? 2 : 1;
}

function pickGaps(count: number, random: RandomSource): number[] {
  const positions = Array.from({ length: SEQUENCE_LENGTH }, (_, position) => position);
  return shuffle(positions.map(String), random).slice(0, count).map(Number).sort((first, second) => first - second);
}

export function generateLettreManquanteExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel } = context;
  const lastIndex = lastLetterIndex(context.lettersUsed, SEQUENCE_LENGTH, levelLastIndex(effectiveLevel));
  const start = Math.floor(random() * (lastIndex - SEQUENCE_LENGTH + 2));
  const ascending = Array.from({ length: SEQUENCE_LENGTH }, (_, step) => letterAt(start + step));
  const isReversed = effectiveLevel === REVERSED_LEVEL || (effectiveLevel > REVERSED_LEVEL && random() < REVERSE_PROBABILITY);
  const letters = isReversed ? [...ascending].reverse() : ascending;
  const shown = letters.map((letter) => showLetter(letter, context.lettersCase, random));
  const gaps = pickGaps(gapCountFor(effectiveLevel), random);
  const rightLetters = gaps.map((position) => shown[position]);
  const choices = [...rightLetters];
  const pool = shuffle(lettersUpTo(lastIndex), random);
  for (const candidate of pool) {
    const isNew = !choices.some((choice) => choice.toLowerCase() === candidate);
    if (isNew && choices.length < rightLetters.length + EXTRA_CHOICES) choices.push(showLetter(candidate, context.lettersCase, random));
  }
  const direction = isReversed ? "lettreManquante.explanationReversed" : "lettreManquante.explanation";
  return {
    statement: {
      sequence: shown.map((letter, position) => (gaps.includes(position) ? "" : letter)),
      gaps,
      choices: shuffle(choices, random),
      isHeard: effectiveLevel === HEARD_LEVEL,
    },
    rightAnswer: rightLetters.join(","),
    explanation: readText(direction, { sequence: shown.join(", "), missing: rightLetters.join(" et ") }),
  };
}
