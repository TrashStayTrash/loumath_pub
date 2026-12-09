// Allow-list of the check-texts script: what is ignored on purpose, one reason per entry.

export const ignoredFolders = [
  { name: "locales", reason: "the French texts live here by design" },
  { name: "data", reason: "game data (words, sentences, credits, English words and theme chips), not screen code" },
];

export const ignoredFiles = [
  { name: "letterTiles.ts", reason: "accent and letter data" },
  { name: "keyboardLayout.ts", reason: "keyboard letters data" },
  { name: "wordPool.ts", reason: "word data" },
];

export const ignoredTemplateTexts = [
  { text: "Lou", reason: "brand span" },
  { text: "Math", reason: "brand span" },
  { text: "L", reason: "brand logo letter" },
];

// Lines containing one of these patterns are not scanned for script strings.
export const ignoredScriptLinePatterns = [
  { pattern: /\bthrow\s+new\s+\w*Error\(/, reason: "developer-only error message" },
  { pattern: /\b(import|export)\b[^"'`]*\bfrom\s/, reason: "import path" },
  { pattern: /^\s*import\s*["']/, reason: "side-effect import path" },
  { pattern: /\bconsole\.\w+\(/, reason: "developer log" },
  { pattern: /\bimport\(/, reason: "dynamic import path" },
];

// Script strings made only of these tokens are CSS classes, colors, keys or paths, not sentences.
export const technicalTokenPattern = /^[a-z0-9_:/.#%()\-,\[\]'=]+$/i;
