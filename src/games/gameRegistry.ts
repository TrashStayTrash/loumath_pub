import type { GameDefinition } from "../types/game";
import { compareGame } from "./nombres-compare/compareGameDefinition";

const GAMES: GameDefinition[] = [compareGame];

/** The game for a jeu.code, or null when it is not built yet. */
export function findGame(gameCode: string): GameDefinition | null {
  return GAMES.find((game) => game.code === gameCode) ?? null;
}
