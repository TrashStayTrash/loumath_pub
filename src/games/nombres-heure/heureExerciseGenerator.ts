import { readText } from "../../helpers/readText";
import type { GeneratedExercise, GeneratorContext } from "../../types/game";
import type { RandomSource } from "../../helpers/shuffle";
import {
  formatClockMinutes,
  formatTime,
  HOURS_ON_CLOCK,
  MINUTES_PER_HOUR,
  MINUTES_PER_MARK,
  minutesOfClockMinutes,
  hourOfClockMinutes,
  toClockMinutes,
} from "./heureTime";

const LATER_LEVEL = 5;
const DIGITAL_LAST_LEVEL = 3;
const BASE_DELAY_MINUTES = 20;
const FIRST_LEVEL_STEP = MINUTES_PER_HOUR;

/** Plan rows of L’heure: the minute step of the big hand (60 means hours only). */
const MINUTE_STEP_BY_LEVEL: Record<number, number> = { 1: FIRST_LEVEL_STEP, 2: 30, 3: 15, 4: MINUTES_PER_MARK, 5: MINUTES_PER_MARK };

function randomMinutes(step: number, random: RandomSource): number {
  return step * Math.floor(random() * (MINUTES_PER_HOUR / step));
}

function explainSet(hour: number, minutes: number): string {
  const time = formatTime(hour, minutes);
  if (minutes === 0) return readText("heure.explainOnTheHour", { time, hour });
  return readText("heure.explainMinutes", { time, hour, mark: minutes / MINUTES_PER_MARK, minutes });
}

export function generateHeureExercise(context: GeneratorContext, random: RandomSource = Math.random): GeneratedExercise {
  const { effectiveLevel, extraSteps } = context;
  const minuteStep = MINUTE_STEP_BY_LEVEL[effectiveLevel];
  if (minuteStep === undefined) throw new Error(`Aucun plan d’heure pour le niveau ${effectiveLevel}.`);
  const hour = 1 + Math.floor(random() * HOURS_ON_CLOCK);
  const minutes = randomMinutes(minuteStep, random);
  const showDigital = effectiveLevel <= DIGITAL_LAST_LEVEL;
  const base = { minuteStep, showDigital };
  if (effectiveLevel < LATER_LEVEL) {
    return {
      statement: { ...base, kind: "set", targetHour: hour, targetMinutes: minutes, startHour: HOURS_ON_CLOCK, startMinutes: 0 },
      rightAnswer: String(toClockMinutes(hour, minutes)),
      explanation: explainSet(hour, minutes),
    };
  }
  const delay = BASE_DELAY_MINUTES + MINUTES_PER_MARK * extraSteps;
  const answer = (toClockMinutes(hour, minutes) + delay) % (HOURS_ON_CLOCK * MINUTES_PER_HOUR);
  const start = formatTime(hour, minutes);
  return {
    statement: { ...base, kind: "later", targetHour: hourOfClockMinutes(answer), targetMinutes: minutesOfClockMinutes(answer), startHour: hour, startMinutes: minutes, delay },
    rightAnswer: String(answer),
    explanation: readText("heure.explainLater", { start, delay, time: formatClockMinutes(answer) }),
  };
}
