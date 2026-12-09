/*
 * Mots de 2e année du primaire, extraits des mots à travailler de cette année.
 * Source : « Liste orthographique, document de référence », Ministère de l'Éducation du Québec
 * (Ministère de l'Éducation et de l'Enseignement supérieur), section « Mots à travailler en 2e année ».
 * Lien : https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/Liste-orthographique-document-reference.pdf
 * Consulté le : 2026-12-08.
 * Statut : droits réservés du gouvernement du Québec, autorisation préalable à demander
 * (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion. Ce n'est PAS une licence ouverte
 * (exception décidée par l'équipe à la règle du contenu ouvert).
 * Contenu : mots simples en minuscules, de 3 à 9 lettres, sans doublon avec les années précédentes.
 */
export const wordsYear2: readonly string[] = [
  "aller celui celle alors amuser cent certains appeler certaines après chanson arrêter chaque arriver ",
  "attendre chez cinquante comme aussi auto comment automne autour coq autre côté avant cour avec ",
  "cousin banane cousine bas déjà basse depuis bois bout dernier brebis dernière bruit café campagne ",
  "canard cane derrière carotte deuxième devant dire donc jamais douze joyeux élève joyeuse jument ",
  "encore laid enfin ensuite laide entendre large entre leçon été lecture face légume faire leur loin ",
  "lorsque madame fantôme faux fausse fée femme mal figure fils fort malade forte froid marier froide ",
  "fruit même mettre mieux haut moi haute moins hiver moment homme monsieur ici idée image monstre ",
  "monter nature non notre quarante nos quatorze que nouveau nouvelle quelque oncle quinze onze reine ",
  "répondre orange rester oui sage paire sans par savoir parent seize parfois semaine partout seul pas ",
  "passer patate patte soixante peau sortir peine sous pendant souvent penser suivre peu sur peur ",
  "surtout tableau porc tant pour tante pourquoi tard prendre près prière prince tellement princesse ",
  "temps printemps toi propre tomber puis toujours tourner tout toute treize trente très trop trouver ",
  "truie venir vers vieux vieille vingt vite voici voilà voix votre vos vrai vraiment zéro",
].join("").split(" ").filter((word) => word.length > 0);
