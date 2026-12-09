import { defineStore } from "pinia";
import { ref } from "vue";
import { ERROR_SOUND_DURATION_MILLISECONDS, playErrorSound } from "../helpers/gameSounds";
import { canSpeakTip, speakTip, stopSpeakingTip } from "../helpers/speakTip";
import { getStudentSettings } from "../api/settings";
import { useStudentStore } from "./studentStore";

/** Silence between the end of the sound and the voice. */
const PAUSE_BEFORE_VOICE_MILLISECONDS = 200;

/**
 * Gentle reaction to a mistake (shake, sound, tip) and the courage star earned
 * by answering again. Never touches scoring, levels or crowns.
 */
export const useFailureReactionStore = defineStore("failureReaction", () => {
  const currentTip = ref<string | null>(null);
  /** Increases at each mistake; the view shakes when it changes. */
  const shakeCount = ref(0);
  /** Mistakes made on the current exercise. */
  const mistakeCount = ref(0);
  /** Courage stars earned in the current series. */
  const courageStarCount = ref(0);
  /** True while the star of the latest retry is shown. */
  const isStarVisible = ref(false);
  /** True while the tip is being spoken or the voice is about to start. */
  const isSpeaking = ref(false);
  let isRetryPending = false;
  /** Identifies the latest reaction so a late answer or a stale speech end is ignored. */
  let reactionId = 0;
  let pendingVoiceTimer: number | null = null;

  function cancelPendingVoice(): void {
    if (pendingVoiceTimer !== null) {
      window.clearTimeout(pendingVoiceTimer);
      pendingVoiceTimer = null;
    }
  }

  /** Sound flags of the active student, read at each mistake; both on when no student is active. */
  async function readSoundSettings(): Promise<{ errorSound: boolean; tipVoice: boolean }> {
    const studentId = useStudentStore().activeStudentId;
    if (studentId === null) return { errorSound: true, tipVoice: true };
    try {
      const { sound } = await getStudentSettings(studentId);
      return { errorSound: sound.error_sound, tipVoice: sound.tip_voice };
    } catch {
      return { errorSound: true, tipVoice: true };
    }
  }

  /** A mistake was made: shake, sound and tip (spoken when a French voice exists and the options allow it). */
  async function reactToMistake(tip: string): Promise<void> {
    reactionId += 1;
    const thisReaction = reactionId;
    currentTip.value = tip;
    shakeCount.value += 1;
    mistakeCount.value += 1;
    isStarVisible.value = false;
    isRetryPending = true;
    cancelPendingVoice();
    stopSpeakingTip();
    isSpeaking.value = false;
    const { errorSound, tipVoice } = await readSoundSettings();
    if (thisReaction !== reactionId) return;
    if (errorSound) playErrorSound();
    if (!tipVoice || !canSpeakTip()) return;
    isSpeaking.value = true;
    const delay = (errorSound ? ERROR_SOUND_DURATION_MILLISECONDS : 0) + PAUSE_BEFORE_VOICE_MILLISECONDS;
    pendingVoiceTimer = window.setTimeout(() => {
      pendingVoiceTimer = null;
      speakTip(tip, () => {
        if (thisReaction === reactionId) isSpeaking.value = false;
      });
    }, delay);
  }

  /** Stops the voice and cancels the pending one; the written tip stays. */
  function skipVoice(): void {
    cancelPendingVoice();
    stopSpeakingTip();
    isSpeaking.value = false;
  }

  /** Any answer after a mistake earns one star of courage. Call before reacting to the answer. */
  function rewardRetryIfPending(): void {
    if (!isRetryPending) return;
    isRetryPending = false;
    courageStarCount.value += 1;
    isStarVisible.value = true;
  }

  /** New exercise: hides the tip and the star, stops the voice. */
  function resetExercise(): void {
    reactionId += 1;
    isSpeaking.value = false;
    currentTip.value = null;
    mistakeCount.value = 0;
    isStarVisible.value = false;
    isRetryPending = false;
    cancelPendingVoice();
    stopSpeakingTip();
  }

  /** New series: also clears the star count. */
  function resetSeries(): void {
    resetExercise();
    courageStarCount.value = 0;
  }

  return {
    currentTip, shakeCount, mistakeCount, courageStarCount, isStarVisible, isSpeaking,
    reactToMistake, skipVoice, rewardRetryIfPending, resetExercise, resetSeries,
  };
});
