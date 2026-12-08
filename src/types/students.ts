/** Mirrors the Rust StudentDto. */
export interface Student {
  id: number;
  prenom: string;
  annee_etude: number;
}

export interface StudentInput {
  firstName: string;
  studyYear: number;
}
