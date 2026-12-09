import { canSpeakTip, speakTip, stopSpeakingTip } from "./speakTip";

/** True when a French voice exists; otherwise the Écouter button is hidden or disabled and the text stays. */
export function canReadAloud(): boolean {
  return canSpeakTip();
}

/** Reads a story aloud with the device voice (fr-CA first). Cancels any speech in progress. */
export function readAloud(story: string, onEnd: () => void = () => undefined): void {
  speakTip(story, onEnd);
}

/** Cancels the speech (new exercise or leaving the game). */
export function stopReadingAloud(): void {
  stopSpeakingTip();
}
