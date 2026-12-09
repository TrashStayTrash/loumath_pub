import { playSoundFile } from "./playSoundFile";

/** Length of the trimmed "wah wah" sound (assets/audio/wah-wah.mp3), plus a small margin. */
export const ERROR_SOUND_DURATION_MILLISECONDS = 1500;

/** The cartoon "wah wah" played at each mistake. */
export function playErrorSound(): void {
  playSoundFile("wah-wah.mp3");
}

/** The cowboy "yeehaw" played when a level is passed (7 out of 10). */
export function playLevelPassedSound(): void {
  playSoundFile("yeehaw.mp3");
}

/** The royal trumpet fanfare played when a crown is earned. */
export function playCrownFanfare(): void {
  playSoundFile("fanfare.ogg");
}
