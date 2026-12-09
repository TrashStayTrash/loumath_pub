export type CreditKind = "font" | "sound" | "image" | "data" | "library";

export type CreditStatus = "open" | "exception";

/** Valeur écrite quand une information n'a pas pu être lue à la source. */
export const CREDIT_TO_VERIFY = "à vérifier";

/** Valeur du chemin quand la ressource n'est pas un fichier. */
export const CREDIT_GENERATED_IN_CODE = "généré dans le code";

export interface CreditEntry {
  name: string;
  kind: CreditKind;
  sourceLink: string;
  author: string;
  licence: string;
  status: CreditStatus;
  path: string;
  note: string;
  /** Name shown when several files share this source (credits screen). */
  groupName?: string;
  /** Note shown for that group instead of the note of one file. */
  groupNote?: string;
}
