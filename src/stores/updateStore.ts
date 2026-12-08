import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { cancelUpdateDownload, checkForUpdate, downloadUpdate, installUpdateAndRestart, listenToUpdateProgress } from "../api/update";
import type { UpdateCardState } from "../types/update";

const FULL_PERCENT = 100;

export const useUpdateStore = defineStore("update", () => {
  const state = ref<UpdateCardState>("consent");
  const hasConsent = ref(false);
  const isChecking = ref(false);
  const availableVersion = ref("");
  const downloadedBytes = ref(0);
  const totalBytes = ref<number | null>(null);

  const percent = computed<number | null>(() =>
    totalBytes.value ? Math.min(FULL_PERCENT, Math.round((downloadedBytes.value / totalBytes.value) * FULL_PERCENT)) : null,
  );

  async function check(): Promise<void> {
    if (!hasConsent.value) return;
    isChecking.value = true;
    try {
      const version = await checkForUpdate();
      availableVersion.value = version ?? "";
      state.value = version ? "available" : "upToDate";
    } catch {
      state.value = "error";
    } finally {
      isChecking.value = false;
    }
  }

  async function install(): Promise<void> {
    downloadedBytes.value = 0;
    totalBytes.value = null;
    state.value = "downloading";
    let stopListening: (() => void) | null = null;
    try {
      stopListening = await listenToUpdateProgress((progress) => {
        downloadedBytes.value = progress.downloadedBytes;
        totalBytes.value = progress.totalBytes;
      });
      const isDownloaded = await downloadUpdate();
      if (!isDownloaded) {
        state.value = "available";
        return;
      }
      state.value = "installing";
      await installUpdateAndRestart();
    } catch {
      state.value = "error";
    } finally {
      stopListening?.();
    }
  }

  async function cancel(): Promise<void> {
    try {
      await cancelUpdateDownload();
    } catch {
      state.value = "error";
    }
  }

  async function retry(): Promise<void> {
    if (availableVersion.value) {
      await install();
    } else {
      await check();
    }
  }

  function resetOnLeave(): void {
    hasConsent.value = false;
    if (state.value === "downloading" || state.value === "installing") return;
    availableVersion.value = "";
    state.value = "consent";
  }

  function postpone(): void {
    hasConsent.value = false;
    availableVersion.value = "";
    state.value = "consent";
  }

  return { state, hasConsent, isChecking, availableVersion, percent, check, install, cancel, retry, postpone, resetOnLeave };
});
