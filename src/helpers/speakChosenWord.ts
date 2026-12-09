import { getStudentSettings } from "../api/settings";
import { useStudentStore } from "../stores/studentStore";
import { speakEnglishWord } from "./speakEnglishWord";

/** Voice flag of the active student; on when no student is active or the settings cannot be read. */
async function isVoiceEnabled(): Promise<boolean> {
  const studentId = useStudentStore().activeStudentId;
  if (studentId === null) return true;
  try {
    const { sound } = await getStudentSettings(studentId);
    return sound.tip_voice;
  } catch {
    return true;
  }
}

/** Speaks an English word the child touched, unless the student turned the voice off. */
export async function speakChosenWord(word: string): Promise<void> {
  if (await isVoiceEnabled()) speakEnglishWord(word);
}
