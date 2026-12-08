import type { TextKey } from "../locales/fr";

export const FIRST_NAME_MAX_LENGTH = 30;
export const STUDY_YEAR_MIN = 1;
export const STUDY_YEAR_MAX = 6;

/** Same rules as the server. Returns the text key of the friendly message, or null when valid. */
export function validateStudentInput(firstName: string, studyYear: number | null): TextKey | null {
  const trimmedName = firstName.trim();
  if (trimmedName.length === 0) return "studentValidation.nameEmpty";
  if (trimmedName.length > FIRST_NAME_MAX_LENGTH) return "studentValidation.nameTooLong";
  if (studyYear === null || studyYear < STUDY_YEAR_MIN || studyYear > STUDY_YEAR_MAX) {
    return "studentValidation.yearMissing";
  }
  return null;
}
