import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { ALPHABET, letterAt } from "../../helpers/alphabet";
import { shuffle, type RandomSource } from "../../helpers/shuffle";

const SEQUENCE_LENGTH = 5;
const EASY_LAST_START_INDEX = 5;
const TWO_GAPS_LEVEL = 2;
const REVERSED_LEVEL = 3;
const MIXED_CASE_LEVEL = 4;
const HEARD_LEVEL = 5;
const EXTRA_CHOICES = 3;
const UPPER_CASE_PROBABILITY = 0.5;

function startIndexRange(effectiveLevel: number): number {
  return effectiveLevel < TWO_GAPS_LEVEL ? EASY_LAST_START_INDEX + 1 : ALPHABET.length - SEQUENCE_LENGTH + 1;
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
  const start = Math.floor(random() * startIndexRange(effectiveLevel));
  const ascending = Array.from({ length: SEQUENCE_LENGTH }, (_, step) => letterAt(start + step));
  const isReversed = effectiveLevel === REVERSED_LEVEL || (effectiveLevel > REVERSED_LEVEL && random() < UPPER_CASE_PROBABILITY);
  const letters = isReversed ? [...ascending].reverse() : ascending;
  const isMixed = effectiveLevel >= MIXED_CASE_LEVEL;
  const shown = letters.map((letter) => (!isMixed || random() < UPPER_CASE_PROBABILITY ? letter.toUpperCase() : letter));
  const gaps = pickGaps(gapCountFor(effectiveLevel), random);
  const rightLetters = gaps.map((position) => shown[position]);
  const choices = [...rightLetters];
  const pool = shuffle(ALPHABET, random);
  for (const candidate of pool) {
    const isNew = !choices.some((choice) => choice.toLowerCase() === candidate);
    if (isNew && choices.length < rightLetters.length + EXTRA_CHOICES) choices.push(!isMixed || random() < UPPER_CASE_PROBABILITY ? candidate.toUpperCase() : candidate);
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
