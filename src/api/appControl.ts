import { invoke } from "@tauri-apps/api/core";

/** Closes the app. */
export function quitApp(): Promise<void> {
  return invoke("quit_app");
}
