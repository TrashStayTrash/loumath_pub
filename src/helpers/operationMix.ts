import type { ArithmeticOperator } from "./arithmeticHelper";
import type { RandomSource } from "./shuffle";

/**
 * How the crowns of an addition or subtraction game mix other operations into its exercises.
 *
 * | Crowns of the game | Other of add / subtract                    | Multiplication and division            |
 * |--------------------|--------------------------------------------|----------------------------------------|
 * | 0                  | 0 %                                        | 0 %                                    |
 * | 1, 2, 3            | 10 %, 20 %, 30 %                           | 0 %, 0 %, 10 % (from the 3rd crown)    |
 * | after the 3rd      | 30 % + 1.25 % per extra crown              | 10 %, then +5 % at 10, 15, 20... crowns |
 *
 * Each share is a chance for one exercise, never a fixed count. The other add / subtract share stops at 50 %,
 * and the multiplication and division share stops at 50 %, so the game's own operation always stays the most frequent
 * or tied. Multiplication and division are drawn half and half.
 */
const CROSS_PERCENT_PER_CROWN = 10;
const CROSS_FULL_STEP_CROWNS = 3;
const CROSS_PERCENT_PER_EXTRA_CROWN = 1.25;
const TABLES_FIRST_CROWN = 3;
const TABLES_FIRST_PERCENT = 10;
const TABLES_SECOND_STEP_CROWN = 10;
const TABLES_STEP_CROWNS = 5;
const TABLES_PERCENT_PER_STEP = 5;
const MAXIMUM_SHARE_PERCENT = 50;
const PERCENT_TOTAL = 100;
const TIE_PERCENT = 50;

export interface OperationShares {
  /** Percent of exercises of the other operation (a subtraction in the additions game, and the reverse). */
  crossPercent: number;
  /** Percent of exercises that are a multiplication or a division. */
  tablesPercent: number;
}

export function computeOperationShares(crownCount: number): OperationShares {
  const crowns = Math.max(0, Math.floor(crownCount));
  const crossPercent = crowns <= CROSS_FULL_STEP_CROWNS
    ? crowns * CROSS_PERCENT_PER_CROWN
    : CROSS_FULL_STEP_CROWNS * CROSS_PERCENT_PER_CROWN + (crowns - CROSS_FULL_STEP_CROWNS) * CROSS_PERCENT_PER_EXTRA_CROWN;
  let tablesPercent = 0;
  if (crowns >= TABLES_SECOND_STEP_CROWN) {
    tablesPercent = TABLES_FIRST_PERCENT + (Math.floor(crowns / TABLES_STEP_CROWNS) - 1) * TABLES_PERCENT_PER_STEP;
  } else if (crowns >= TABLES_FIRST_CROWN) {
    tablesPercent = TABLES_FIRST_PERCENT;
  }
  return {
    crossPercent: Math.min(MAXIMUM_SHARE_PERCENT, crossPercent),
    tablesPercent: Math.min(MAXIMUM_SHARE_PERCENT, tablesPercent),
  };
}

type AddOrSubtract = Extract<ArithmeticOperator, "add" | "subtract">;

/** Operations that can appear in a game of this crown level (the sign choices of the written problems). */
export function operationsAvailable(own: AddOrSubtract, crownCount: number): ArithmeticOperator[] {
  const { crossPercent, tablesPercent } = computeOperationShares(crownCount);
  const other: AddOrSubtract = own === "add" ? "subtract" : "add";
  const operations: ArithmeticOperator[] = [own];
  if (crossPercent > 0) operations.push(other);
  if (tablesPercent > 0) operations.push("multiply", "divide");
  return operations.sort((first, second) => ORDER.indexOf(first) - ORDER.indexOf(second));
}

const ORDER: ArithmeticOperator[] = ["add", "subtract", "multiply", "divide"];

/** Draws the operation of one exercise from the crown shares. */
export function pickOperation(own: AddOrSubtract, crownCount: number, random: RandomSource): ArithmeticOperator {
  const { crossPercent, tablesPercent } = computeOperationShares(crownCount);
  const roll = random() * PERCENT_TOTAL;
  if (roll < tablesPercent) return random() * PERCENT_TOTAL < TIE_PERCENT ? "multiply" : "divide";
  if (roll < tablesPercent + crossPercent) return own === "add" ? "subtract" : "add";
  return own;
}
