/** Codes des 10 thèmes d'anglais (les mêmes que le réglage `anglais.themes` du backend). */
export const ENGLISH_THEME_CODES = [
  "animaux", "ecole", "maison", "outils", "couleurs",
  "nombres", "nourriture", "corps", "vetements", "famille",
] as const;

export type EnglishThemeCode = (typeof ENGLISH_THEME_CODES)[number];

/** Image OpenMoji : fichier de `assets/images/openmoji/`. Couleur ou nombre : dessiné en CSS. */
export type EnglishImage =
  | { kind: "openmoji"; file: string }
  | { kind: "color"; colorValue: string }
  | { kind: "number"; value: number };

export interface EnglishWord {
  word: string;
  theme: EnglishThemeCode;
  image: EnglishImage;
  french: string;
}
