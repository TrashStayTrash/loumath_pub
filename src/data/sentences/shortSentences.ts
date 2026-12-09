/**
 * Short sentences written by hand for LouMath (no copied text). Status: to be proofread by the user.
 * The first word carries the capital letter; the final punctuation is stored apart. Québec use: no space before ? and !.
 * Hyphenated words (Veux-tu) count as one word. Easy sentences first; the word count sets the level.
 */
export type SentencePunctuation = "." | "?" | "!";

export interface ShortSentence {
  words: string[];
  punctuation: SentencePunctuation;
}

export const SHORT_SENTENCES: ShortSentence[] = [
  { words: ["La", "poule", "mange"], punctuation: "." },
  { words: ["Le", "chat", "dort"], punctuation: "." },
  { words: ["Maman", "chante", "fort"], punctuation: "." },
  { words: ["Le", "bébé", "rit"], punctuation: "." },
  { words: ["Léa", "joue", "dehors"], punctuation: "." },
  { words: ["Le", "soleil", "brille"], punctuation: "." },
  { words: ["Aimes-tu", "la", "neige"], punctuation: "?" },
  { words: ["Quelle", "belle", "journée"], punctuation: "!" },
  { words: ["Le", "lapin", "saute"], punctuation: "." },
  { words: ["Mon", "papa", "travaille"], punctuation: "." },
  { words: ["Il", "pleut", "beaucoup"], punctuation: "." },
  { words: ["Julie", "boit", "du", "lait"], punctuation: "." },
  { words: ["Mon", "ami", "joue", "dehors"], punctuation: "." },
  { words: ["Elle", "lit", "un", "livre"], punctuation: "." },
  { words: ["Où", "est", "ma", "tuque"], punctuation: "?" },
  { words: ["Le", "chat", "boit", "du", "lait"], punctuation: "." },
  { words: ["Ma", "sœur", "mange", "une", "banane"], punctuation: "." },
  { words: ["Nous", "jouons", "dans", "la", "neige"], punctuation: "." },
  { words: ["Il", "fait", "très", "chaud", "aujourd’hui"], punctuation: "." },
  { words: ["Mon", "frère", "joue", "au", "hockey", "dehors"], punctuation: "." },
  { words: ["Elle", "met", "ses", "bottes", "pour", "sortir"], punctuation: "." },
  { words: ["Aimes-tu", "les", "crêpes", "avec", "du", "sirop"], punctuation: "?" },
  { words: ["La", "vache", "mange", "l’herbe"], punctuation: "." },
  { words: ["Papa", "conduit", "la", "voiture"], punctuation: "." },
  { words: ["Nous", "allons", "à", "l’école"], punctuation: "." },
  { words: ["Le", "chien", "aime", "courir"], punctuation: "." },
  { words: ["Où", "est", "mon", "manteau"], punctuation: "?" },
  { words: ["Veux-tu", "jouer", "avec", "moi"], punctuation: "?" },
  { words: ["Quel", "beau", "gros", "chien"], punctuation: "!" },
  { words: ["Mon", "frère", "mange", "une", "pomme"], punctuation: "." },
  { words: ["Léa", "lit", "un", "livre", "drôle"], punctuation: "." },
  { words: ["Le", "petit", "chien", "court", "vite"], punctuation: "." },
  { words: ["Papa", "lave", "la", "grosse", "auto"], punctuation: "." },
  { words: ["Où", "est", "ton", "chapeau", "rouge"], punctuation: "?" },
  { words: ["Quel", "beau", "dessin", "tu", "fais"], punctuation: "!" },
  { words: ["Le", "chat", "dort", "sur", "le", "divan"], punctuation: "." },
  { words: ["Les", "enfants", "jouent", "dans", "la", "cour"], punctuation: "." },
  { words: ["Ma", "sœur", "lit", "un", "livre", "drôle"], punctuation: "." },
  { words: ["Nous", "allons", "au", "parc", "ce", "soir"], punctuation: "." },
  { words: ["Veux-tu", "jouer", "avec", "moi", "au", "parc"], punctuation: "?" },
  { words: ["Où", "est", "mon", "grand", "chapeau", "rouge"], punctuation: "?" },
  { words: ["Quel", "beau", "dessin", "tu", "as", "fait"], punctuation: "!" },
];
