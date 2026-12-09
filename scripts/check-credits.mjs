// Vérifie que chaque fichier de ressource est dans le registre des crédits
// (src/data/credits) avec une licence ouverte. Les exceptions sont des avertissements.
import { createRequire } from "node:module";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const rootFolder = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const registryFolder = join(rootFolder, "src", "data", "credits");
const assetFolders = ["src/assets/fonts", "assets/images", "assets/audio"];
const ignoredExtensions = [".css", ".txt", ".md"];
const openLicencePrefixes = ["CC0", "CC BY", "CC BY-SA", "MIT", "Apache-2.0", "Licence Pixabay", "SIL OFL"];

const moduleCache = new Map();
function loadModule(filePath) {
  if (moduleCache.has(filePath)) return moduleCache.get(filePath).exports;
  const source = readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  moduleCache.set(filePath, module);
  const localRequire = (request) =>
    request.startsWith(".") ? loadModule(join(dirname(filePath), `${request}.ts`)) : require(request);
  new Function("module", "exports", "require", outputText)(module, module.exports, localRequire);
  return module.exports;
}

function listFiles(folder) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder).flatMap((name) => {
    const fullPath = join(folder, name);
    return statSync(fullPath).isDirectory() ? listFiles(fullPath) : [fullPath];
  });
}

function isOpenLicence(licence) {
  return openLicencePrefixes.some((prefix) => licence === prefix || licence.startsWith(`${prefix} `) || licence.startsWith(`${prefix}-`));
}

const { creditEntries } = loadModule(join(registryFolder, "creditEntries.ts"));
const failures = [];
const warnings = [];

for (const entry of creditEntries) {
  if (entry.status === "exception") warnings.push(`Exception: ${entry.name} (${entry.licence}) - ${entry.path}`);
}

for (const assetFolder of assetFolders) {
  const absoluteFolder = join(rootFolder, assetFolder);
  if (!existsSync(absoluteFolder)) {
    console.log(`Dossier absent, ignoré: ${assetFolder}`);
    continue;
  }
  for (const filePath of listFiles(absoluteFolder)) {
    const relativePath = relative(rootFolder, filePath).split("\\").join("/");
    if (ignoredExtensions.some((extension) => relativePath.endsWith(extension))) continue;
    const entry = creditEntries.find((candidate) => candidate.path === relativePath);
    if (!entry) failures.push(`Fichier absent du registre: ${relativePath}`);
    else if (entry.status === "exception") warnings.push(`Fichier sous exception: ${relativePath}`);
    else if (!isOpenLicence(entry.licence)) failures.push(`Licence non ouverte (${entry.licence}): ${relativePath}`);
    else console.log(`OK ${relativePath} (${entry.licence})`);
  }
}

warnings.forEach((message) => console.log(`AVERTISSEMENT ${message}`));
failures.forEach((message) => console.log(`ECHEC ${message}`));
console.log(`${failures.length} échec(s), ${warnings.length} avertissement(s)`);
process.exit(failures.length > 0 ? 1 : 0);
