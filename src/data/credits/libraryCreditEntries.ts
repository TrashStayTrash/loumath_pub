import type { CreditEntry } from "./creditTypes";

const NO_NOTE = "Licence lue dans le package.json de la bibliothèque.";

function libraryEntry(
  name: string,
  sourceLink: string,
  author: string,
  licence: string,
  note: string = NO_NOTE,
): CreditEntry {
  return {
    name,
    kind: "library",
    sourceLink,
    author,
    licence,
    status: "open",
    path: "package.json",
    note,
  };
}

export const libraryCreditEntries: readonly CreditEntry[] = [
  libraryEntry("Vue", "https://vuejs.org/", "Evan You", "MIT"),
  libraryEntry("Vuetify", "https://vuetifyjs.com", "John Leider", "MIT"),
  libraryEntry("Pinia", "https://pinia.vuejs.org", "Eduardo San Martin Morote", "MIT"),
  libraryEntry("Vue Router", "https://router.vuejs.org", "Eduardo San Martin Morote", "MIT"),
  libraryEntry("Material Design Icons (@mdi/font)", "https://materialdesignicons.com", "Austin Andrews", "Apache-2.0"),
  libraryEntry(
    "Tauri (@tauri-apps/api)",
    "https://github.com/tauri-apps/tauri",
    "Tauri Programme within The Commons Conservancy",
    "Apache-2.0 OR MIT",
    "Lu le 2026-12-08 dans node_modules/@tauri-apps/api : package.json (contributors : « Tauri Programme within The Commons Conservancy », license : « Apache-2.0 OR MIT ») et LICENSE-MIT (« Copyright (c) 2017 - Present Tauri Apps Contributors »).",
  ),
  libraryEntry(
    "Tauri plugin opener",
    "https://github.com/tauri-apps/plugins-workspace",
    "The Tauri Programme in the Commons Conservancy",
    "MIT OR Apache-2.0",
    "Lu le 2026-12-08 dans node_modules/@tauri-apps/plugin-opener : package.json (license : « MIT OR Apache-2.0 », sans champ auteur) et LICENSE.spdx (PackageSupplier : « The Tauri Programme in the Commons Conservancy »).",
  ),
  libraryEntry(
    "Apache ECharts",
    "https://echarts.apache.org",
    "The Apache Software Foundation",
    "Apache-2.0",
    "Lu le 2026-12-08 dans node_modules/echarts : package.json (license : « Apache-2.0 », sans champ auteur) et NOTICE (« Copyright 2017-2026 The Apache Software Foundation »).",
  ),
  libraryEntry("Vue ECharts", "https://github.com/ecomfe/vue-echarts", "GU Yiling", "MIT"),
];
