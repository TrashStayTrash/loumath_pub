/*
 * Mots de 4e année du primaire, extraits des mots à travailler de cette année.
 * Source : « Liste orthographique, document de référence », Ministère de l'Éducation du Québec
 * (Ministère de l'Éducation et de l'Enseignement supérieur), section « Mots à travailler en 4e année ».
 * Lien : https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/Liste-orthographique-document-reference.pdf
 * Consulté le : 2026-12-08.
 * Statut : droits réservés du gouvernement du Québec, autorisation préalable à demander
 * (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion. Ce n'est PAS une licence ouverte
 * (exception décidée par l'équipe à la règle du contenu ouvert).
 * Contenu : mots simples en minuscules, de 3 à 9 lettres, sans doublon avec les années précédentes.
 */
export const wordsYear4: readonly string[] = [
  "aube aucun accident accord aucune adorer affreux autant affreuse agir avance aventure aide bec ",
  "besoin ailleurs ainsi ajouter améliorer biscuit amitié bizarre amusant bleuet bol amusante ancien ",
  "bond bottine ancienne bouger ange boule anneau annoncer bulle cabane cachette cage arracher caillou ",
  "arranger capable arrière arrivée capitaine carton assurer attacher cas continent contraire casser ",
  "corde côte coupe couper courage crayon cela créer creux creuse croix curieux curieuse dangereux ",
  "debout centre début décider cependant déclarer défi chaleur champion déjeuner chance délicieux ",
  "chanceux chanceuse départ chapitre désert chaussure désormais chef dessous chocolat dessus chuchoter ",
  "détective cirque détester détruire colère dieu différent compagnie compte conduire confiance ",
  "contenir content contente difficile énorme entrée directeur envie envoyer direction épaule époque ",
  "équipe distance escalier dollar espace espèce espoir double esprit essayer doucement est douceur ",
  "étage doute état dragon étrange drôle durant étudier échapper échelle éclair éclairer éviter éclater ",
  "effet exister également expliquer élire éloigner façon émotion fatiguer empêcher fermé emporter ",
  "fermée fêter fillette fin endroit immense force forme foule framboise front fumer insister garde ",
  "instant intérieur gardien gardienne gâteau geste intrépide inventer gramme inviter joueur joueuse ",
  "jurer grave grotte habitude hasard hâte justement héros kilomètre héroïne hésiter hier hockey ",
  "horizon horreur huile lac humeur hurler laine lait imaginer lampe lance larme laver minuscule misère ",
  "mission mode mouvement mystère net léger légère nette nombreux lequel nombreuse laquelle nommer nord ",
  "normal normaux lunette normale normales nue magie numéro magique objet obliger observer occasion ",
  "odeur opération malgré ordinaire oser ouest ouvrage paille mariage paix papillon marquer pardon ",
  "pardonner marraine matière médaille médecin mélange message messe métro meuble parmi prison parole ",
  "problème parrain proche partir profiter passé profond patiner pêche profonde pensée promenade phoque ",
  "propos piano puisque pire placer plaire pupitre plancher pur planète plat pure quart pleurer ",
  "quartier plume quatrième plutôt poème pointe poitrine pont port poste quitter quoi pourtant racisme ",
  "poussière raison ramasser préféré ramener préférée rapporter réalité présence presser refaire prêt ",
  "réfléchir refrain prête regard prier rentrer repartir repasser répéter réplique soccer réponse soi ",
  "reposer sol soldat respirer soldate solution reste sombre retour sommeil rêve sommet revoir sorcier ",
  "rideau sorcière rôle sort roue sortie royaume soudain ruban ruelle soudaine sable salon souffle sang ",
  "soupe sauf soupirer sauter scène sourire seconde statue secours sud secret suffire suivant secrète ",
  "suivante selon sûr sens serrer seulement signe silence simple surprise singe système sinon situation ",
  "ski tas tenir terrible théâtre toilette toit tôt toutefois travail travaux tresse unique univers ",
  "utile vampire veille vendre vérité vide vin visiter vivant vivante",
].join("").split(" ").filter((word) => word.length > 0);
