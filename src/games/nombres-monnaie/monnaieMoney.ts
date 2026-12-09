import { readText } from "../../helpers/readText";

const NON_BREAKING_SPACE = " ";
const CENTS_PER_DOLLAR = 100;
const FIRST_BILL_VALUE = 500;

/** Every piece of Canadian money the game draws, in cents, from the smallest to the largest. */
export const MONEY_VALUES = [5, 10, 25, 100, 200, 500] as const;

export type MoneyValue = (typeof MONEY_VALUES)[number];

export function isBill(value: number): boolean {
  return value >= FIRST_BILL_VALUE;
}

/** Québec format: "40 ¢", "2 $", "1,25 $". */
export function formatMoney(cents: number): string {
  if (cents < CENTS_PER_DOLLAR) return `${cents}${NON_BREAKING_SPACE}¢`;
  const dollars = Math.floor(cents / CENTS_PER_DOLLAR);
  const rest = cents % CENTS_PER_DOLLAR;
  const amount = rest === 0 ? String(dollars) : `${dollars},${String(rest).padStart(2, "0")}`;
  return `${amount}${NON_BREAKING_SPACE}$`;
}

/** Fewest-pieces way to make an amount with the given values, written like "25 ¢ + 10 ¢". */
export function describeSimpleChange(cents: number, values: readonly number[]): string {
  const pieces: string[] = [];
  let remaining = cents;
  for (const value of [...values].sort((first, second) => second - first)) {
    while (remaining >= value) {
      pieces.push(formatMoney(value));
      remaining -= value;
    }
  }
  if (remaining !== 0) throw new Error(`Impossible de former ${cents} avec ces pièces.`);
  return pieces.join(" + ");
}

export function describePiece(value: number): string {
  return readText(isBill(value) ? "monnaie.billLabel" : "monnaie.coinLabel", { amount: formatMoney(value) });
}
