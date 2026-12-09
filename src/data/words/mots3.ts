/*
 * Mots de 3e année du primaire, extraits des mots à travailler de cette année.
 * Source : « Liste orthographique, document de référence », Ministère de l'Éducation du Québec
 * (Ministère de l'Éducation et de l'Enseignement supérieur), section « Mots à travailler en 3e année ».
 * Lien : https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/Liste-orthographique-document-reference.pdf
 * Consulté le : 2026-12-08.
 * Statut : droits réservés du gouvernement du Québec, autorisation préalable à demander
 * (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion. Ce n'est PAS une licence ouverte
 * (exception décidée par l'équipe à la règle du contenu ouvert).
 * Contenu : mots simples en minuscules, de 3 à 9 lettres, sans doublon avec les années précédentes.
 */
export const wordsYear3: readonly string[] = [
  "abri balle acheter ballon bande adulte barbe affaire bateau âge bâton agneau battre aider allure ",
  "bête alphabet amour bien amoureux bientôt boire amoureuse bonheur ampoule bonhomme année bonjour ",
  "bonsoir apporter bord apprendre botte approcher bouchon bouteille argent branche assez brutal ",
  "attention attraper brutaux aussitôt brutale autobus brutales avaler bureau avancer but cacher avion ",
  "cadeau avril camion baigner car bain cause certain certaine chacun chacune cri crier chagrin crise ",
  "chaise croire champ cuisine changer chant danger chasse danse chasser danser chasseur date chasseuse ",
  "décembre château découvrir chiffre dedans choisir dehors choix demain cinéma demande clair demi ",
  "claire demie coin déposer combien commencer descendre diriger compter docteur congé docteure ",
  "consoler doigt conte dos continuer droit contre corps droite costume coucher couleur dur courant ",
  "courir dure cours écouter course écrire court église embrasser courte enquête crème ensemble entrer ",
  "environ goutte épais groupe guerre épaisse habiter espérer étoile hauteur exemple herbe facile ",
  "hôpital faim faute hôpitaux fer horrible ferme important fermer février fier jambe janvier fière ",
  "jeter fil jeune film joue fixe jouet fleuve journal fond fou journaux juillet juin folle jus frais ",
  "juste fraise laisser frapper lancer gagner langue garder lendemain lentement gauche lèvre libre ",
  "genou lieu genre lièvre gens ligne gentil lion lionne gentille longtemps glace lumière glisser gorge ",
  "machine mourir moyen magasin mur mai murmure museau naissance maladie malheur neuve nid manquer ",
  "nombre marché nourrir marcher novembre mari nuage occuper mars octobre mauvais offrir ombre mauvaise ",
  "méchant oublier ours méchante ourse meilleur ouvert meilleure ouverte ménage pâle mener pantalon mer ",
  "métal parc part métaux partie métier passage mètre patin payer pencher milieu perdre mille permettre ",
  "photo millier pièce million mine minuit minute min mois moitié montrer morceau mort morte pierre ",
  "pile pin plan plastique pleuvoir question plusieurs raconter poche radio poids rappeler poil rat ",
  "point rate porter rayon poser réaction posséder recevoir possible recherche pot rejoindre poudre ",
  "remarquer pousser remettre poussin remonter remplir préférer renard préparer renarde présenter ",
  "presque rendre prix repas prochain reprendre prochaine retard retenir retourner retrouver réussir ",
  "réveiller revenir promener rêver promettre riche protéger quel rien rire rivière rond téléphone ",
  "ronde terminer rouler terrain ruisseau timide sabot tirer saison toucher salle tour salut santé ",
  "traverser sapin trésor sauver triste sec troisième sèche secouer sembler sentier sentir trottoir ",
  "septembre trou service tuer servir usine soie vacances soigner valoir soin ventre soirée verre ",
  "verser sorte vêtement souhaiter viande soulier village souper vinaigre sourcil visite souvenir ",
  "vitesse spectacle vivre sucre voisin suite voisine sujet voiture surface voyage taille vue zoo",
].join("").split(" ").filter((word) => word.length > 0);
