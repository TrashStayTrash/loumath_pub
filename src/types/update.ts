/** Mirrors `UpdateProgress` in src-tauri/src/updater/update_progress.rs. */
export interface UpdateProgress {
  downloadedBytes: number;
  totalBytes: number | null;
}

/** Screen state of the update card in the settings page. */
export type UpdateCardState = "consent" | "upToDate" | "available" | "downloading" | "installing" | "error";
