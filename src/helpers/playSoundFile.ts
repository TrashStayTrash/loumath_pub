const AUDIO_URLS = import.meta.glob("../../assets/audio/*.{ogg,mp3}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const DEFAULT_VOLUME = 0.7;

/** Plays a file of assets/audio. Does nothing if the sound cannot play. Follows the device volume. */
export function playSoundFile(fileName: string, volume: number = DEFAULT_VOLUME): void {
  const url = AUDIO_URLS[`../../assets/audio/${fileName}`];
  if (!url || typeof Audio === "undefined") {
    return;
  }
  const sound = new Audio(url);
  sound.volume = volume;
  sound.play().catch(() => undefined);
}
