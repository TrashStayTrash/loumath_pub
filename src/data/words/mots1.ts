/*
 * Mots de 1re année du primaire, extraits des mots à travailler de cette année.
 * Source : « Liste orthographique, document de référence », Ministère de l'Éducation du Québec
 * (Ministère de l'Éducation et de l'Enseignement supérieur), section « Mots à travailler en 1re année ».
 * Lien : https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/Liste-orthographique-document-reference.pdf
 * Consulté le : 2026-12-08.
 * Statut : droits réservés du gouvernement du Québec, autorisation préalable à demander
 * (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion. Ce n'est PAS une licence ouverte
 * (exception décidée par l'équipe à la règle du contenu ouvert).
 * Contenu : mots simples en minuscules, de 3 à 9 lettres, sans doublon avec les années précédentes.
 */
export const wordsYear1: readonly string[] = [
  "chat chatte aile chaud aimer chaude chemin cher chercher cheval air ami chevaux amie cheveu animal ",
  "chien animaux chienne arbre chose avoir ciel cinq beau cœur cou belle beaucoup coup dame dans bébé ",
  "blanc demander blanche bleu dent deux bon devenir bonne devoir bonbon dimanche bouche dix bras ",
  "donner brun dormir doux brune carte douce chambre chanter des chapeau eau jeu jeudi école joie joli ",
  "enfant jouer être jour journée lapin lapine famille les lettre fenêtre lever lire fête lit livre feu ",
  "long longue feuille loup louve fille lundi lune finir main mais fleur maison maman fois manger ",
  "marche forêt mardi matin frère merci mercredi garçon mère grand midi mon grande gris mes monde grise ",
  "gros grosse heure heureux heureuse histoire huit elle jardin jaune montagne plaisir plein mouton ",
  "musique pleine pluie plus poisson pomme neige porte neuf poule nez poupée noir pouvoir premier nom ",
  "nous nuit première œil yeux œuf quand oiseau quatre queue oreille qui regarder ouvrir robe page roi ",
  "pain rose papa rouge papier route parler rue pauvre sac pays samedi père sept personne six sœur ",
  "petit soir petite soleil son souris phrase table pied place terre tête ton tes train trois une vélo ",
  "vendredi vent vert verte vie ville visage voir voler vouloir vous",
].join("").split(" ").filter((word) => word.length > 0);
