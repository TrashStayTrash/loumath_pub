import { invoke } from "@tauri-apps/api/core";

/** Adds one courage star (a retry after a mistake) to the subject of the game and resolves the subject total. */
export function addCourageStar(studentId: number, gameCode: string): Promise<number> {
  return invoke("add_courage_star", { studentId, gameCode });
}
