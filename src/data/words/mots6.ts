/*
 * Mots de 6e année du primaire, extraits des mots à travailler de cette année.
 * Source : « Liste orthographique, document de référence », Ministère de l'Éducation du Québec
 * (Ministère de l'Éducation et de l'Enseignement supérieur), section « Mots à travailler en 6e année ».
 * Lien : https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/Liste-orthographique-document-reference.pdf
 * Consulté le : 2026-12-08.
 * Statut : droits réservés du gouvernement du Québec, autorisation préalable à demander
 * (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion. Ce n'est PAS une licence ouverte
 * (exception décidée par l'équipe à la règle du contenu ouvert).
 * Contenu : mots simples en minuscules, de 3 à 9 lettres, sans doublon avec les années précédentes.
 */
export const wordsYear6: readonly string[] = [
  "abondance appuyer absence aptitude absent armoire artère absente artisan accepter artisane assiette ",
  "accrocher astre accuser attaquer achat attirer acheteur acheteuse acteur actrice audace actualité ",
  "auditeur addition auditrice admettre autrefois autrement âgé averse avertir âgée agence aveugle ",
  "agiter agréable baisser aimable balance alcool balcon aliment banlieue banque barque allumer barrage ",
  "amateur barre amatrice beige berger bergère amener beurre blancheur blesser anglaise angle antiquité ",
  "blouse boisson chirurgie bourse cire brave client cliente bravoure clientèle brillant clocher ",
  "coiffure brillante colis brin combattre comique brochure comité concert canal canaux candidat ",
  "confort candidate confusion caporal congrès conserver caporaux consigne caporale caporales caprice ",
  "carré courageux carreau catégorie courbe cavalier cracher cavalière création ceci croiser céder ",
  "croyance cuisse célèbre danseur centaine danseuse cerf charbon charrette chauffeur chêne chiffon ",
  "chimie élégance décrire éléphant éléphante demeurer élevage élever déplacer émettre déranger emmener ",
  "dessert emprunt dessiner deuil endormir deviner enfoncer dispute entourer distrait envers environs ",
  "distraite épaisseur divan épingle division divorce estime dizaine domicile étalage dont étape doré ",
  "étendue éternité dorée étoffe dresser étouffer étroit durée écolier étroite écolière évident écurie ",
  "édifice évidente effacer évier égout examiner excellent électeur électrice élection excursion ",
  "excuser expert golfe experte gonfler explosion graisse grammaire extrémité grandir fabriquer gras ",
  "façade facilité grasse fermeture grenier feuillage griffe gronder grosseur guérir hache fondre haie ",
  "formation horaire humain fossé foudre humaine fragile humide hygiène française idiot franchir idiote ",
  "frotter fuir futur gamin imitation gamine garage impôt garantie incapable géant géante industrie ",
  "infirmité gémir injure génie inquiéter glacé glacée mandat marais marbre instinct marmite intense ",
  "marteau mât matinée mécanisme menteur inventeur menteuse mentir mérite jambon miel mince minerai ",
  "minorité jumeau modestie jumelle mont monument mouche moustique moyenne lâche muet lâcheté muette ",
  "largeur murmurer musicien lenteur lessive nager liaison nageur libérer nageuse librairie nappe ",
  "livrer naufrage local nettoyage neveu locaux nièce locataire logique loisir luxe mâchoire noyer ",
  "placard nul planche plateau nulle plonger obtenir poêle odorat poignée orchestre politesse ordonner ",
  "pommade oreiller pompier orphelin pompière orpheline oubli portier ouïe portière ouverture paiement ",
  "potager panne pouce pansement poumon paquebot pourboire parachute parcours paresse parfait précision ",
  "prêter parfaite prêtre parlement prévenir partage prévoir principal passée passeport pasteur pâté ",
  "péril pétrole pharmacie propreté pistolet robinet puissant rougir roux puissante puits rousse pureté ",
  "saint ralentir rarement sainte rasoir rassurer salaire saleté réaliser saluer récolte sandwich sauce ",
  "reculer réduction scolaire refus sculpture règne séance seau remercier sécher rentrée second réparer ",
  "reproche sel réseau selle semblable semelle séparer sergent ressource sergente sève sévère rhume ",
  "risquer siffler rivage sifflet signal signaux sirop situer taureau soit taxe sonner sou tige ",
  "souffler tissage soulever tonneau souple torchon sourd torrent tourisme sourde touriste spécial ",
  "spéciaux spéciale spéciales tragédie tranche sport trembler sportif tribunal sportive tribunaux ",
  "ustensile stade stage utiliser station vague structure vain supporter vaine vallon vaste vendeur ",
  "sympathie vendeuse venger syndicat vente tabac vérifier taire véritable tantôt veste taper veston ",
  "tarif vigueur villa vis vivement",
].join("").split(" ").filter((word) => word.length > 0);
