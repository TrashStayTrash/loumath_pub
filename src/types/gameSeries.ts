import type { HelpSettings } from "./settings";

/** Response of start_game_series (snake_case, like the Rust object). */
export interface StartedGameSeries {
  game_id: number;
  game_name: string;
  niveau: number;
  partie_no: number;
  serie_no: number;
  crown_count: number;
  /** N value of each level 1 to 5 (index 0 to 4). */
  number_levels: number[];
  /** Serialized statement of the last exercise of this student and game, or null. */
  last_enonce: string | null;
  help: HelpSettings;
}

/** What record_exercise receives (camelCase, like the Rust request). */
export interface RecordedExercise {
  gameCode: string;
  partieNo: number;
  niveau: number;
  serieNo: number;
  exerciceNo: number;
  /** Serialized JSON statement. */
  enonce: string;
  /** First wrong answer, or null when succeeded at first try (or on timeout). */
  reponseDonnee: string | null;
  bonneReponse: string;
  explication?: string;
  reussi: boolean;
  tempsMs?: number;
}

/** Response of finish_game_series (snake_case). */
export interface FinishedGameSeries {
  success_count: number;
  passed: boolean;
  niveau: number;
  termine: boolean;
  crown_count: number;
}

export interface FinishGameSeriesRequest {
  studentId: number;
  gameCode: string;
  partieNo: number;
  niveau: number;
  serieNo: number;
}
