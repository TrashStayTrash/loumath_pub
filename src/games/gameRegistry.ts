import type { GameDefinition } from "../types/game";
import { additionsGame } from "./nombres-additions/additionsGameDefinition";
import { soustractionsGame } from "./nombres-soustractions/soustractionsGameDefinition";
import { problemesAdditionGame } from "./nombres-problemes-addition/problemesAdditionGameDefinition";
import { problemesSoustractionGame } from "./nombres-problemes-soustraction/problemesSoustractionGameDefinition";
import { avantApresGame } from "./nombres-avant-apres/avantApresGameDefinition";
import { compareGame } from "./nombres-compare/compareGameDefinition";
import { compterGame } from "./nombres-compter/compterGameDefinition";
import { dizainesUnitesGame } from "./nombres-dizaines-unites/dizainesUnitesGameDefinition";
import { memoireGame } from "./nombres-memoire-calculs/memoireGameDefinition";
import { heureGame } from "./nombres-heure/heureGameDefinition";
import { droiteNumeriqueGame } from "./nombres-droite-numerique/droiteNumeriqueGameDefinition";
import { monnaieGame } from "./nombres-monnaie/monnaieGameDefinition";
import { ordreGame } from "./nombres-ordre/ordreGameDefinition";
import { pairImpairGame } from "./nombres-pair-impair/pairImpairGameDefinition";
import { plusPetitGrandGame } from "./nombres-plus-petit-grand/plusPetitGrandGameDefinition";
import { suitesGame } from "./nombres-suites/suitesGameDefinition";
import { lettresAvantApresGame } from "./lettres-avant-apres/lettresAvantApresGameDefinition";
import { lettresLettreManquanteGame } from "./lettres-lettre-manquante/lettresLettreManquanteGameDefinition";
import { lettresSonMystereGame } from "./lettres-son-mystere/sonMystereGameDefinition";
import { motsOrdreAlphabetiqueGame } from "./mots-ordre-alphabetique/motsOrdreAlphabetiqueGameDefinition";
import { motsLettresManquantesGame } from "./mots-lettres-manquantes/motsLettresManquantesGameDefinition";
import { motsSyllabesGame } from "./mots-syllabes/syllabesGameDefinition";
import { anglaisMemoireGame } from "./anglais-memoire-mot-image/anglaisMemoireGameDefinition";
import { motsUnOuUneGame } from "./mots-un-ou-une/unOuUneGameDefinition";
import { motsMiniDicteeGame } from "./mots-mini-dictee/miniDicteeGameDefinition";
import { motsDicteeSemaineGame } from "./mots-dictee-semaine/dicteeSemaineGameDefinition";
import { motsPhraseMelangeeGame } from "./mots-phrase-melangee/phraseGameDefinition";
import { imagesEtMotsGame } from "./anglais-images-et-mots/imagesEtMotsGameDefinition";

const GAMES: GameDefinition[] = [imagesEtMotsGame, anglaisMemoireGame,motsMiniDicteeGame, motsDicteeSemaineGame, motsPhraseMelangeeGame, lettresAvantApresGame,lettresLettreManquanteGame, lettresSonMystereGame, motsOrdreAlphabetiqueGame, motsLettresManquantesGame, motsSyllabesGame, motsUnOuUneGame, compareGame, compterGame, ordreGame, plusPetitGrandGame, avantApresGame, pairImpairGame, dizainesUnitesGame, droiteNumeriqueGame, suitesGame, monnaieGame, heureGame, memoireGame, additionsGame, soustractionsGame, problemesAdditionGame, problemesSoustractionGame];

/** The game for a jeu.code, or null when it is not built yet. */
export function findGame(gameCode: string): GameDefinition | null {
  return GAMES.find((game) => game.code === gameCode) ?? null;
}
