const NON_BREAKING_SPACE = " ";
export const HOURS_ON_CLOCK = 12;
export const MINUTES_PER_HOUR = 60;
export const MINUTES_PER_MARK = 5;
export const MINUTES_ON_CLOCK = HOURS_ON_CLOCK * MINUTES_PER_HOUR;
const MINUTE_DIGITS = 2;

/** Hour as shown on a clock face: 1 to 12 (0 becomes 12). */
export function clockHour(hourValue: number): number {
  return hourValue % HOURS_ON_CLOCK === 0 ? HOURS_ON_CLOCK : hourValue % HOURS_ON_CLOCK;
}

/** Québec format: "3 h", "3 h 30", "3 h 05". */
export function formatTime(hour: number, minutes: number): string {
  const hourText = `${clockHour(hour)}${NON_BREAKING_SPACE}h`;
  if (minutes === 0) return hourText;
  return `${hourText}${NON_BREAKING_SPACE}${String(minutes).padStart(MINUTE_DIGITS, "0")}`;
}

/** Minutes since 12 h on the 12-hour clock, from 0 to 719. */
export function toClockMinutes(hour: number, minutes: number): number {
  return ((hour % HOURS_ON_CLOCK) * MINUTES_PER_HOUR + minutes) % MINUTES_ON_CLOCK;
}

export function hourOfClockMinutes(clockMinutes: number): number {
  return clockHour(Math.floor(clockMinutes / MINUTES_PER_HOUR));
}

export function minutesOfClockMinutes(clockMinutes: number): number {
  return clockMinutes % MINUTES_PER_HOUR;
}

export function formatClockMinutes(clockMinutes: number): string {
  return formatTime(hourOfClockMinutes(clockMinutes), minutesOfClockMinutes(clockMinutes));
}
