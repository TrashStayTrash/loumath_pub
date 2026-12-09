/** Mirrors the Rust SubjectGameDto. */
export interface SubjectGame {
  id: string;
  nom: string;
  niveau: number;
  termine: boolean;
  crown_count: number;
  star_count: number;
}

/** Mirrors the Rust SubjectGamesDto. */
export interface SubjectGames {
  matiere: string;
  crown_total: number;
  star_total: number;
  games: SubjectGame[];
}
