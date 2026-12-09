import type { EnglishWord } from "./englishTypes";

/** Mots dessinés en CSS (aucun fichier image) : la valeur de chaque couleur est une donnée de contenu, notée en rgb(). */
const colors: ReadonlyArray<[string, string, string]> = [
  ["red", "rouge", "rgb(229, 57, 53)"], ["blue", "bleu", "rgb(30, 136, 229)"], ["green", "vert", "rgb(67, 160, 71)"],
  ["yellow", "jaune", "rgb(253, 216, 53)"], ["orange", "orange", "rgb(251, 140, 0)"], ["purple", "violet", "rgb(142, 36, 170)"],
  ["pink", "rose", "rgb(244, 143, 177)"], ["brown", "brun", "rgb(109, 76, 65)"], ["black", "noir", "rgb(33, 33, 33)"],
  ["white", "blanc", "rgb(250, 250, 250)"],
];

const numbers: ReadonlyArray<[string, string]> = [
  ["one", "un"], ["two", "deux"], ["three", "trois"], ["four", "quatre"], ["five", "cinq"],
  ["six", "six"], ["seven", "sept"], ["eight", "huit"], ["nine", "neuf"], ["ten", "dix"],
];

export const englishDrawnWords: readonly EnglishWord[] = [
  ...colors.map(([word, french, colorValue]): EnglishWord => ({ word, theme: "couleurs", image: { kind: "color", colorValue }, french })),
  ...numbers.map(([word, french], index): EnglishWord => ({ word, theme: "nombres", image: { kind: "number", value: index + 1 }, french })),
];
