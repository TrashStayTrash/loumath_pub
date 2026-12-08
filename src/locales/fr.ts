import { frGames } from "./frGames";
import { frHome } from "./frHome";
import { frSettings } from "./frSettings";
import { frStudents } from "./frStudents";
import { frUpdate } from "./frUpdate";

const frShared = {
  "app.name": "LouMath",
  "app.credits": "Crédits et licences",

  "subject.nombres.title": "Nombres",
  "subject.nombres.description": "Compter et calculer",
  "subject.nombres.badge": "123",
  "subject.lettres.title": "Lettres",
  "subject.lettres.description": "Reconnaître l’alphabet",
  "subject.lettres.badge": "Ab",
  "subject.mots.title": "Mots",
  "subject.mots.description": "Lire et écrire des mots",
  "subject.mots.badge": "Mot",
  "subject.anglais.title": "Anglais",
  "subject.anglais.description": "Apprendre des mots en anglais",
  "subject.anglais.badge": "Hi!",

  "year.short.1": "1re",
  "year.short.2": "2e",
  "year.short.3": "3e",
  "year.short.4": "4e",
  "year.short.5": "5e",
  "year.short.6": "6e",

  "game.finished": "Jeu terminé !",
  "game.level": "Niveau {level}",

  "game.nombres.compter": "Compter des objets",
  "game.nombres.mets_en_ordre": "Croissant et décroissant",
  "game.nombres.plus_petit_ou_plus_grand": "Trier autour d’une carte",
  "game.nombres.compare": "Les signes > < =",
  "game.nombres.avant_et_apres": "Le nombre d’avant et d’après",
  "game.nombres.additions": "Calculs de 1 à N",
  "game.nombres.soustractions": "Calculs de 1 à N",
  "game.nombres.problemes_addition": "Petites histoires",
  "game.nombres.problemes_soustraction": "Petites histoires",
  "game.nombres.monnaie": "Payer et rendre la monnaie",
  "game.nombres.dizaines_et_unites": "Barres de 10 et cubes",
  "game.nombres.droite_numerique": "Placer un nombre sur la ligne",
  "game.nombres.suites": "Bonds de 1, 2, 5, 10",
  "game.nombres.pair_impair": "Trier dans deux paniers",
  "game.nombres.heure": "Placer les aiguilles",
  "game.nombres.memoire_calculs": "Un calcul et sa réponse",
  "game.lettres.avant_et_apres": "La lettre d’avant et d’après",
  "game.lettres.son_mystere": "Écouter et trouver le son",
  "game.mots.ordre_alphabetique": "Ranger des mots de A à Z",
  "game.mots.lettres_manquantes": "Compléter un mot",
  "game.mots.syllabes": "Former un mot de la liste",
  "game.mots.phrase_melangee": "Remettre les mots en ordre",
  "game.mots.un_ou_une": "Le bon petit mot",
  "game.mots.mini_dictee": "Écouter et écrire",
  "game.anglais.images_et_mots": "Glisser le mot sous l’image",
  "game.anglais.memoire_mot_image": "Retrouver les paires",
} as const;

export const fr = {
  ...frShared,
  ...frHome,
  ...frGames,
  ...frUpdate,
  ...frStudents,
  ...frSettings,
} as const;

export type TextKey = keyof typeof fr;
