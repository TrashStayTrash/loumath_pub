/** Notes of the "hohooooo" sound: two short notes, then a long falling one. */
interface OopsNote {
  startSeconds: number;
  durationSeconds: number;
  startFrequencyHertz: number;
  endFrequencyHertz: number;
}

const OOPS_NOTES: readonly OopsNote[] = [
  { startSeconds: 0, durationSeconds: 0.25, startFrequencyHertz: 440, endFrequencyHertz: 400 },
  { startSeconds: 0.35, durationSeconds: 0.25, startFrequencyHertz: 400, endFrequencyHertz: 360 },
  { startSeconds: 0.7, durationSeconds: 1.6, startFrequencyHertz: 360, endFrequencyHertz: 180 },
];
const PEAK_VOLUME = 0.45;
const SILENT_VOLUME = 0.0001;
const FADE_IN_SECONDS = 0.02;
const MILLISECONDS_PER_SECOND = 1000;
const CLOSE_MARGIN_MILLISECONDS = 300;

/** Total length of the sound, from the same notes that are scheduled. */
export const OOPS_DURATION_MILLISECONDS =
  Math.max(...OOPS_NOTES.map((note) => note.startSeconds + note.durationSeconds)) * MILLISECONDS_PER_SECOND;

function scheduleNote(context: AudioContext, note: OopsNote): void {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + note.startSeconds;
  const end = start + note.durationSeconds;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(note.startFrequencyHertz, start);
  oscillator.frequency.exponentialRampToValueAtTime(note.endFrequencyHertz, end);
  gain.gain.setValueAtTime(SILENT_VOLUME, start);
  gain.gain.exponentialRampToValueAtTime(PEAK_VOLUME, start + FADE_IN_SECONDS);
  gain.gain.exponentialRampToValueAtTime(SILENT_VOLUME, end);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(start);
  oscillator.stop(end);
}

/**
 * Plays a soft falling "hohooooo" made with the Web Audio API (no sound file).
 * Does nothing when the API is missing. Follows the device volume.
 */
export function playGentleOops(): void {
  if (typeof AudioContext === "undefined") {
    return;
  }
  const context = new AudioContext();
  OOPS_NOTES.forEach((note) => scheduleNote(context, note));
  window.setTimeout(() => void context.close(), OOPS_DURATION_MILLISECONDS + CLOSE_MARGIN_MILLISECONDS);
}
