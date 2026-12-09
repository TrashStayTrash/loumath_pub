# Crédits et licences

Copie manuelle du registre `src/data/credits/` (source unique). Les entrées « à vérifier » n'ont pas pu être lues à la source.

## Polices
| Nom | Auteur | Licence | Source | Fichier |
|---|---|---|---|---|
| Fredoka | The Fredoka Project Authors | SIL OFL 1.1 | https://github.com/hafontia/Fredoka-One | src/assets/fonts/fredoka-latin-wght-normal.woff2 |
| Nunito | The Nunito Project Authors (concepteur : Vernon Adams) | SIL OFL 1.1 | https://github.com/googlefonts/nunito | src/assets/fonts/nunito-latin-wght-normal.woff2 |

Licence copiée dans `src/assets/fonts/OFL.txt` (ne reprend que l'avis de Fredoka). Nunito, lu le 2026-12-08 : le README de googlefonts/nunito indique « by Vernon Adams », licence « OFL-1.1 », et son OFL.txt commence par « Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito) ».

## Sons
| Nom | Auteur | Licence | Source | Fichier |
|---|---|---|---|---|
| Voix de l'appareil | aucun (fournie par le système) | Non applicable (aucun fichier distribué) | aucune | aucun fichier (voix de l'appareil) |
| Pixabay : « wah wah » (erreur) et « yeehaw » (niveau réussi) | Pixabay | Licence Pixabay | https://pixabay.com/service/license-summary/ | assets/audio/wah-wah.mp3, assets/audio/yeehaw.mp3 |
| Fanfare de la couronne (Classic fanfare lick) | fvcalderan | CC0 | https://opengameart.org/content/classic-fanfare-lick | assets/audio/fanfare.ogg |

## Images
| Nom | Auteur | Licence | Source | Fichier |
|---|---|---|---|---|
| Formes dessinées (CSS et SVG) | Équipe LouMath | Créé pour le projet | aucune | généré dans le code |
| Icônes de l'application | à vérifier | à vérifier | https://github.com/tauri-apps/tauri/tree/dev/crates/tauri-cli/templates/app/src-tauri/icons | src-tauri/icons/ |
| Émojis affichés | aucun (fournis par le système) | Non applicable (aucun fichier distribué) | aucune | généré dans le code |
| OpenMoji (72 images des jeux d'anglais) | OpenMoji contributors | CC BY-SA 4.0 | https://openmoji.org | assets/images/openmoji/ |

Voix de l'appareil et émojis : fournis par le système, aucun fichier dans l'application. Les images des jeux d'anglais viennent d'OpenMoji (CC BY-SA 4.0, dépôt https://github.com/hfg-gmuend/openmoji, licence dans `assets/images/openmoji/LICENSE.txt`). Icônes, lu le 2026-12-08 : les 16 noms de fichiers sont ceux du modèle d'icônes Tauri et icon.ico est identique octet pour octet à celui du modèle (dépôt tauri-apps/tauri, licence Apache-2.0 selon GitHub), mais les PNG diffèrent de la branche dev : origine non prouvée, reste à vérifier.

## Données
| Nom | Auteur | Licence | Statut |
|---|---|---|---|
| Liste orthographique du Ministère (1re à 6e année) | Ministère de l'Éducation du Québec | Droits réservés du gouvernement du Québec | EXCEPTION (non ouverte) |

Source : https://cdn-contenu.quebec.ca/cdn-contenu/education/pfeq/primaire/Liste-orthographique-document-reference.pdf
Fichiers : `src/data/words/mots1.ts` à `mots6.ts`. Utilisée par décision de l'équipe. Autorisation à demander (droitdauteur@mcc.gouv.qc.ca) avant toute diffusion.

## Bibliothèques
Licences lues dans le `package.json` de chaque bibliothèque.

| Nom | Auteur | Licence | Source |
|---|---|---|---|
| Vue | Evan You | MIT | https://vuejs.org/ |
| Vuetify | John Leider | MIT | https://vuetifyjs.com |
| Pinia | Eduardo San Martin Morote | MIT | https://pinia.vuejs.org |
| Vue Router | Eduardo San Martin Morote | MIT | https://router.vuejs.org |
| Material Design Icons (@mdi/font) | Austin Andrews | Apache-2.0 | https://materialdesignicons.com |
| Tauri (@tauri-apps/api) | Tauri Programme within The Commons Conservancy | Apache-2.0 OR MIT | https://github.com/tauri-apps/tauri |
| Tauri plugin opener | The Tauri Programme in the Commons Conservancy | MIT OR Apache-2.0 | https://github.com/tauri-apps/plugins-workspace |
| Apache ECharts | The Apache Software Foundation | Apache-2.0 | https://echarts.apache.org |
| Vue ECharts | GU Yiling | MIT | https://github.com/ecomfe/vue-echarts |

Notes (lues le 2026-12-08 dans node_modules) :
- @tauri-apps/api : package.json (contributors « Tauri Programme within The Commons Conservancy », license « Apache-2.0 OR MIT »), LICENSE-MIT (« Copyright (c) 2017 - Present Tauri Apps Contributors »).
- Tauri plugin opener : package.json (license « MIT OR Apache-2.0 », sans champ auteur), LICENSE.spdx (PackageSupplier « The Tauri Programme in the Commons Conservancy »).
- Apache ECharts : package.json (license « Apache-2.0 », sans champ auteur), NOTICE (« Copyright 2017-2026 The Apache Software Foundation »).
