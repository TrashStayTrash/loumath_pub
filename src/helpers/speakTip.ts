const PREFERRED_LANGUAGE = "fr-CA";
const FALLBACK_LANGUAGE_PREFIX = "fr";
const SPEECH_RATE = 0.9;

function pickFrenchVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const exact = voices.find((voice) => voice.lang.replace("_", "-") === PREFERRED_LANGUAGE);
  const french = voices.find((voice) => voice.lang.toLowerCase().startsWith(FALLBACK_LANGUAGE_PREFIX));
  return exact ?? french ?? null;
}

/** True when the device can speak French; the written tip stays the fallback otherwise. */
export function canSpeakTip(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && pickFrenchVoice() !== null;
}

/**
 * Speaks the tip with a French voice (fr-CA first). Does nothing when the API or a French voice is missing.
 * `onEnd` is called when the speech finishes, fails or is cancelled.
 */
export function speakTip(tip: string, onEnd: () => void): void {
  if (!canSpeakTip()) {
    onEnd();
    return;
  }
  const voice = pickFrenchVoice();
  const utterance = new SpeechSynthesisUtterance(tip);
  utterance.lang = voice?.lang ?? PREFERRED_LANGUAGE;
  utterance.voice = voice;
  utterance.rate = SPEECH_RATE;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

/** Stops any tip being spoken (used when the student leaves the game). */
export function stopSpeakingTip(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
