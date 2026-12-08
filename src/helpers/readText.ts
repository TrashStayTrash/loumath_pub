import { fr, type TextKey } from "../locales/fr";

export type SubjectCode = "nombres" | "lettres" | "mots" | "anglais";

const subjectCodes: readonly string[] = ["nombres", "lettres", "mots", "anglais"];

export function readText(key: TextKey, values: Record<string, string | number> = {}): string {
  return Object.entries(values).reduce(
    (text: string, [name, value]) => text.split(`{${name}}`).join(String(value)),
    fr[key],
  );
}

export function isSubjectCode(code: string): code is SubjectCode {
  return subjectCodes.includes(code);
}

export function readSubjectText(subject: SubjectCode, field: "title" | "description" | "badge"): string {
  return readText(`subject.${subject}.${field}`);
}

/** Returns the description of a game, or an empty string when its code has no text yet. */
export function readGameDescription(gameCode: string): string {
  const key = `game.${gameCode}`;
  return key in fr ? fr[key as TextKey] : "";
}

/** Short label of a study year, such as "1re" or "3e". */
export function readYearLabel(studyYear: number): string {
  return readText(`year.short.${studyYear}` as TextKey);
}
