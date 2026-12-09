import { readText } from "../../helpers/readText";
import type { TextKey } from "../../locales/fr";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import { describeSimpleChange, formatMoney, MONEY_VALUES } from "./monnaieMoney";
import type { RandomSource } from "../../helpers/shuffle";

type MonnaieKind = "pay" | "change";

const ITEM_COUNT = 6;
const CENT_STEP = 5;
const CHANGE_LEVEL = 5;
const HIDDEN_TOTAL_LEVEL = 4;
const PAID_AMOUNTS = [100, 200, 500];

interface PayPlan { maximumPrice: number; minimumPrice: number; trayMaximum: number }

/** Plan rows of La monnaie for levels 1 to 4: price range and largest piece offered. */
const PAY_PLANS: Record<number, PayPlan> = {
  1: { minimumPrice: 10, maximumPrice: 50, trayMaximum: 10 },
  2: { minimumPrice: 10, maximumPrice: 100, trayMaximum: 25 },
  3: { minimumPrice: 25, maximumPrice: 300, trayMaximum: 200 },
  4: { minimumPrice: 50, maximumPrice: 500, trayMaximum: 500 },
};

function randomStep(minimum: number, maximum: number, random: RandomSource): number {
  return minimum + CENT_STEP * Math.floor(random() * ((maximum - minimum) / CENT_STEP + 1));
}

function trayUpTo(maximum: number): number[] {
  return MONEY_VALUES.filter((value) => value <= maximum);
}

function buildExercise(kind: MonnaieKind, itemIndex: number, price: number, paid: number, tray: number[], showTotal: boolean): GeneratedExercise {
  const target = kind === "pay" ? price : paid - price;
  const item = readText(`monnaie.item.${itemIndex}` as TextKey);
  const explanationKey: TextKey = kind === "pay" ? "monnaie.payExplanation" : "monnaie.changeExplanation";
  return {
    statement: { kind, itemIndex, price, paid, tray, showTotal },
    rightAnswer: String(target),
    explanation: readText(explanationKey, {
      item,
      price: formatMoney(price),
      paid: formatMoney(paid),
      change: formatMoney(target),
      example: describeSimpleChange(target, tray),
    }),
  };
}

export function generateMonnaieExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, extraSteps } = context;
  const itemIndex = Math.floor(random() * ITEM_COUNT);
  if (effectiveLevel >= CHANGE_LEVEL) {
    const baseAmount = PAID_AMOUNTS[Math.floor(random() * PAID_AMOUNTS.length)];
    const paid = baseAmount * (1 + extraSteps);
    const price = randomStep(CENT_STEP, paid - CENT_STEP, random);
    return buildExercise("change", itemIndex, price, paid, trayUpTo(paid - CENT_STEP), true);
  }
  const plan = PAY_PLANS[effectiveLevel];
  if (plan === undefined) throw new Error(`Aucun plan de monnaie pour le niveau ${effectiveLevel}.`);
  const price = randomStep(plan.minimumPrice, plan.maximumPrice, random);
  return buildExercise("pay", itemIndex, price, 0, trayUpTo(plan.trayMaximum), effectiveLevel < HIDDEN_TOTAL_LEVEL);
}
