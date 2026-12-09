/**
 * Mystery sound words, written by hand for LouMath (no copied text). Status: to be proofread by the user.
 * A word is split as before + spelling + after; the student hears the whole word and fills the spelling.
 * Pieces are lower case, without accents on purpose only where the real word has none.
 */
export interface MysterySoundWord {
  before: string;
  spelling: string;
  after: string;
}

/** Level 1 to 3: the student picks the sound. The key is the sound shown as [key]. */
export const SOUND_WORDS: Record<string, MysterySoundWord[]> = {
  on: [
    { before: "mout", spelling: "on", after: "" },
    { before: "ball", spelling: "on", after: "" },
    { before: "sav", spelling: "on", after: "" },
    { before: "mel", spelling: "on", after: "" },
    { before: "citr", spelling: "on", after: "" },
    { before: "avi", spelling: "on", after: "" },
  ],
  an: [
    { before: "mam", spelling: "an", after: "" },
    { before: "b", spelling: "an", after: "ane" },
    { before: "m", spelling: "an", after: "teau" },
    { before: "pl", spelling: "an", after: "te" },
    { before: "gr", spelling: "an", after: "d" },
    { before: "r", spelling: "an", after: "g" },
  ],
  ou: [
    { before: "l", spelling: "ou", after: "p" },
    { before: "ch", spelling: "ou", after: "" },
    { before: "r", spelling: "ou", after: "e" },
    { before: "s", spelling: "ou", after: "ris" },
    { before: "b", spelling: "ou", after: "che" },
    { before: "p", spelling: "ou", after: "le" },
  ],
  oi: [
    { before: "", spelling: "oi", after: "seau" },
    { before: "p", spelling: "oi", after: "sson" },
    { before: "ét", spelling: "oi", after: "le" },
    { before: "v", spelling: "oi", after: "ture" },
    { before: "r", spelling: "oi", after: "" },
    { before: "b", spelling: "oi", after: "re" },
  ],
  in: [
    { before: "lap", spelling: "in", after: "" },
    { before: "jard", spelling: "in", after: "" },
    { before: "sap", spelling: "in", after: "" },
    { before: "cous", spelling: "in", after: "" },
    { before: "moul", spelling: "in", after: "" },
    { before: "mat", spelling: "in", after: "" },
  ],
};

/** Level 4 and 5: the student picks the spelling of a sound. The key is the sound, the value its possible spellings. */
export const SPELLING_CHOICES: Record<string, string[]> = {
  o: ["o", "au", "eau"],
  nasal: ["in", "ain", "an", "en"],
};

export const SPELLING_WORDS: Record<string, MysterySoundWord[]> = {
  o: [
    { before: "gât", spelling: "eau", after: "" },
    { before: "bat", spelling: "eau", after: "" },
    { before: "chap", spelling: "eau", after: "" },
    { before: "cad", spelling: "eau", after: "" },
    { before: "tabl", spelling: "eau", after: "" },
    { before: "", spelling: "au", after: "tobus" },
    { before: "ch", spelling: "au", after: "d" },
    { before: "j", spelling: "au", after: "ne" },
    { before: "m", spelling: "o", after: "to" },
    { before: "vél", spelling: "o", after: "" },
    { before: "pian", spelling: "o", after: "" },
  ],
  nasal: [
    { before: "lap", spelling: "in", after: "" },
    { before: "jard", spelling: "in", after: "" },
    { before: "sap", spelling: "in", after: "" },
    { before: "cous", spelling: "in", after: "" },
    { before: "dem", spelling: "ain", after: "" },
    { before: "tr", spelling: "ain", after: "" },
    { before: "cop", spelling: "ain", after: "" },
    { before: "terr", spelling: "ain", after: "" },
    { before: "mam", spelling: "an", after: "" },
    { before: "or", spelling: "an", after: "ge" },
    { before: "b", spelling: "an", after: "ane" },
    { before: "d", spelling: "en", after: "tiste" },
    { before: "", spelling: "en", after: "fant" },
    { before: "c", spelling: "en", after: "tre" },
    { before: "arg", spelling: "en", after: "t" },
    { before: "serp", spelling: "en", after: "t" },
  ],
};
