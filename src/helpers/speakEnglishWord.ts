const ENGLISH_LANGUAGES = ["en-CA", "en-US"];
const FALLBACK_LANGUAGE_PREFIX = "en";
const SPEECH_RATE = 0.8;

function normalizeLanguage(voice: SpeechSynthesisVoice): string {
  return voice.lang.replace("_", "-");
}

function pickEnglishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  for (const language of ENGLISH_LANGUAGES) {
    const exact = voices.find((voice) => normalizeLanguage(voice) === language);
    if (exact) return exact;
  }
  return voices.find((voice) => voice.lang.toLowerCase().startsWith(FALLBACK_LANGUAGE_PREFIX)) ?? null;
}

/** True when the device can speak English (en-CA, en-US, then any en voice). */
export function canSpeakEnglish(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && pickEnglishVoice() !== null;
}

/** Speaks an English word with an English voice. Does nothing when no English voice exists. */
export function speakEnglishWord(word: string, onEnd: () => void = () => {}): void {
  const voice = canSpeakEnglish() ? pickEnglishVoice() : null;
  if (!voice) {
    onEnd();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = voice.lang;
  utterance.voice = voice;
  utterance.rate = SPEECH_RATE;
  utterance.onend = onEnd;
  utterance.onerror = onEnd;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
