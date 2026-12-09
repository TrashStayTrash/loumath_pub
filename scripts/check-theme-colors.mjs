// Usage: node scripts/check-theme-colors.mjs
// Fails if a theme colour used in src/ is not defined in src/theme/loumathTheme.ts,
// or if a hex colour appears in src/ outside the theme file.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const sourceFolder = "src";
const themeFile = join("src", "theme", "loumathTheme.ts");
const ignoredFolders = ["mocks", "assets"];
const extensions = [".vue", ".ts", ".css"];
const vuetifyBuiltIns = ["transparent", "white", "black", "inherit", "current"];

function listFiles(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      return ignoredFolders.includes(name) ? [] : listFiles(path);
    }
    return extensions.some((extension) => name.endsWith(extension)) ? [path] : [];
  });
}

const themeSource = readFileSync(themeFile, "utf8");
const defined = new Set(
  [...themeSource.matchAll(/^\s*"?([a-z-]+)"?:\s*"#[0-9a-fA-F]{3,8}"/gm)].map((match) => match[1]),
);

const used = new Map();
const hexFindings = [];
for (const file of listFiles(sourceFolder)) {
  if (file === themeFile) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    const where = `${relative(".", file)}:${index + 1}`;
    const names = [
      ...[...line.matchAll(/--v-theme-([a-z-]+)/g)].map((match) => match[1]),
      ...[...line.matchAll(/(?<![:\w-])color="([a-z-]+)"/g)].map((match) => match[1]),
      ...[...(line.match(/:color="[^"]*"/g) ?? []).join(" ").matchAll(/'([a-z-]+)'/g)].map((match) => match[1]),
      ...[...line.matchAll(/\b(?:text|bg)-(ink-soft|ink|primary|secondary|info|success|warning|error|nombres|lettres|mots|anglais|crown-soft|crown-ink|crown|surface-variant|surface|background)\b/g)].map((match) => match[1]),
    ];
    for (const name of names) if (!used.has(name)) used.set(name, where);
    if (/#[0-9a-fA-F]{3,8}\b/.test(line)) hexFindings.push(where);
  });
}

const missing = [...used].filter(([name]) => !defined.has(name) && !vuetifyBuiltIns.includes(name));
console.log(`Defined in theme: ${defined.size}; used in src: ${used.size}`);
for (const [name, where] of missing) console.log(`MISSING ${name} (first use ${where})`);
for (const where of hexFindings) console.log(`HEX outside theme: ${where}`);
if (missing.length > 0 || hexFindings.length > 0) process.exit(1);
console.log("OK: every colour used is defined; no hex outside the theme file.");
