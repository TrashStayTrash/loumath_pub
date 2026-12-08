export const PARENT_CHECK_FACTOR_MIN = 6;
export const PARENT_CHECK_FACTOR_MAX = 9;

export interface ParentCheckQuestion {
  firstFactor: number;
  secondFactor: number;
}

function pickFactor(): number {
  return PARENT_CHECK_FACTOR_MIN + Math.floor(Math.random() * (PARENT_CHECK_FACTOR_MAX - PARENT_CHECK_FACTOR_MIN + 1));
}

/** A new multiplication question at each call. */
export function createParentCheckQuestion(): ParentCheckQuestion {
  return { firstFactor: pickFactor(), secondFactor: pickFactor() };
}

export function isParentCheckAnswerCorrect(question: ParentCheckQuestion, answer: string): boolean {
  const typedNumber = Number(answer.trim());
  return answer.trim() !== "" && typedNumber === question.firstFactor * question.secondFactor;
}
