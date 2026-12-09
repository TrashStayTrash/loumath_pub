/**
 * Common nouns with their gender, written by hand for LouMath (no copied text). Status: to be proofread by the user.
 * Only Québec French nouns whose gender is certain; nouns with hesitating usage are left out.
 * "m" is masculine and "f" is feminine. Regular plural: the generator adds an s (nouns ending in s, x, z, al, au, eu are skipped for plurals).
 */
export type NounGender = "m" | "f";
export interface GenderedNoun { word: string; gender: NounGender }

export const FIRST_YEAR_NOUNS: GenderedNoun[] = [
  ...["chat", "chien", "ballon", "livre", "arbre", "lit", "pain", "nez", "soleil", "camion", "crayon", "sac", "bras", "pied", "doigt", "ami", "cadeau", "oiseau"].map((word): GenderedNoun => ({ word, gender: "m" })),
  ...["maison", "table", "porte", "chaise", "fleur", "lune", "pomme", "dent", "main", "tête", "voiture", "poule", "plume", "école", "orange", "étoile"].map((word): GenderedNoun => ({ word, gender: "f" })),
];

export const SECOND_YEAR_NOUNS: GenderedNoun[] = [
  ...["jardin", "bonbon", "cheval", "hiver", "avion", "éléphant", "magasin", "lapin", "singe", "fromage", "nuage", "village", "escalier", "ordinateur", "stylo", "dessin", "hôtel", "orage"].map((word): GenderedNoun => ({ word, gender: "m" })),
  ...["fenêtre", "cuisine", "banane", "valise", "souris", "girafe", "histoire", "rivière", "montagne", "chemise", "assiette", "araignée", "image", "salade", "herbe", "bouteille", "tortue", "île"].map((word): GenderedNoun => ({ word, gender: "f" })),
];
