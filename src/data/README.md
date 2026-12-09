# src/data

Données statiques partagées de l'application, rangées par thème dans un sous-dossier.

- `credits/` : registre unique des ressources (polices, sons, images, données, bibliothèques) avec source, auteur et licence. La page Crédits, `CREDITS.md` et `scripts/check-credits.mjs` partent de ce registre.
- Les listes de mots du Ministère sont rangées par l'autre chantier (voir `src/games/` ou `src/data/words/`).
- `sentences/` : phrases courtes écrites à la main pour LouMath (à faire relire), utilisées par le jeu Phrase mélangée.
- `syllables/` : mots coupés en syllabes, écrits à la main pour LouMath (à faire relire), utilisés par le jeu Syllabes à assembler.
- `words/nounsWithGender.ts` : noms avec leur genre (masculin ou féminin), écrits à la main pour LouMath (à faire relire), utilisés par le jeu Un ou une.
