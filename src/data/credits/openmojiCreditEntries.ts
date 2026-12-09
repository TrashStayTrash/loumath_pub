import { englishOpenmojiWords } from "../english/englishOpenmojiWords";
import type { CreditEntry } from "./creditTypes";

const OPENMOJI_SOURCE = "https://openmoji.org";

/** Une entrée par fichier OpenMoji utilisé (la liste vient des données d'anglais). */
export const openmojiCreditEntries: readonly CreditEntry[] = englishOpenmojiWords.flatMap((entry) =>
  entry.image.kind === "openmoji"
    ? [{
        name: `OpenMoji : ${entry.word}`,
        kind: "image" as const,
        sourceLink: OPENMOJI_SOURCE,
        author: "OpenMoji contributors",
        licence: "CC BY-SA 4.0",
        status: "open" as const,
        groupName: "OpenMoji",
        groupNote: "Images des jeux d'anglais.",
        path: `assets/images/openmoji/${entry.image.file}`,
        note: "Copié du dépôt https://github.com/hfg-gmuend/openmoji (dossier color/svg). Licence dans assets/images/openmoji/LICENSE.txt.",
      }]
    : [],
);
