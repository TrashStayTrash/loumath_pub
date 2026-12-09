export const frDizainesUnites = {
  "dizainesUnites.question": "Forme le nombre",
  "dizainesUnites.questionWords": "Forme le nombre écrit en lettres",
  "dizainesUnites.addHundred": "+ Plaque de 100",
  "dizainesUnites.addTen": "+ Barre de 10",
  "dizainesUnites.addUnit": "+ Cube de 1",
  "dizainesUnites.zoneLabel": "Ta zone de construction",
  "dizainesUnites.removeHundred": "Plaque de 100. Touche pour la reprendre.",
  "dizainesUnites.removeTen": "Barre de 10. Touche pour la reprendre.",
  "dizainesUnites.removeUnit": "Cube de 1. Touche pour le reprendre.",
  "dizainesUnites.total": "{hundreds} centaine(s), {tens} dizaine(s) et {units} unité(s) = {total}",
  "dizainesUnites.totalHidden": "{hundreds} centaine(s), {tens} dizaine(s) et {units} unité(s) = ?",
  "dizainesUnites.targetLabel": "Le nombre à former : {number}",
  "dizainesUnites.explanation": "{number}, c’est {tens} dizaine(s) et {units} unité(s) : {tens} barre(s) de 10 et {units} cube(s).",
  "dizainesUnites.explanationHundreds": "{number}, c’est {hundreds} centaine(s), {tens} dizaine(s) et {units} unité(s) : {hundreds} plaque(s) de 100, {tens} barre(s) de 10 et {units} cube(s).",
} as const;

/** French number words used when the number is written in letters. */
export const frNumberWords = {
  zeroToNineteen: [
    "zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix",
    "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf",
  ],
  tensFromTwenty: ["vingt", "trente", "quarante", "cinquante", "soixante"],
  and: "et",
  seventy: "soixante",
  eighty: "quatre-vingt",
} as const;
