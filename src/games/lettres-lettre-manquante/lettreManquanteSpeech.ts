import { canReadAloud, readAloud, stopReadingAloud } from "../../helpers/readAloud";

/** Says one letter with the device voice; false when no French voice exists (the screen shows a kind message). */
export function sayLetter(letter: string, onEnd: () => void): boolean {
  if (!canReadAloud()) return false;
  readAloud(letter.toUpperCase(), onEnd);
  return true;
}

export function stopSayingLetter(): void {
  stopReadingAloud();
}
