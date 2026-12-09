// Usage: node scripts/check-texts.mjs [rootFolder]   (default: src)
// Fails when French interface text is written in screen code instead of src/locales/.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import {
  ignoredFolders,
  ignoredFiles,
  ignoredTemplateTexts,
  ignoredScriptLinePatterns,
  technicalTokenPattern,
} from "./checkTextsAllowList.mjs";

const rootFolder = process.argv[2] ?? "src";
const scannedFolders = ["components", "views", "games", "stores", "helpers"];
const extensions = [".vue", ".ts"];
const textAttributes = ["label", "placeholder", "title", "aria-label", "alt", "hint", "text"];
const letterPattern = /\p{L}/u;
const accentedLetterPattern = /[À-ÿŒœ]/;

function readSource(file) {
  try {
    return readFileSync(file, "utf8");
  } catch (error) {
    console.error(`Cannot read ${file}: ${error.message}`);
    process.exit(2);
  }
}

function listFiles(folder) {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) {
      return ignoredFolders.some((entry) => entry.name === name) ? [] : listFiles(path);
    }
    const wanted = extensions.some((extension) => name.endsWith(extension));
    return wanted && !ignoredFiles.some((entry) => entry.name === name) ? [path] : [];
  });
}

function blankOut(source, pattern) {
  return source.replace(pattern, (match) => match.replace(/[^\n]/g, " "));
}

function lineOf(source, offset) {
  return source.slice(0, offset).split("\n").length;
}

function findTemplateTexts(source) {
  const start = source.indexOf("<template>");
  const end = source.lastIndexOf("</template>");
  if (start === -1 || end === -1) return [];
  const template = blankOut(blankOut(source.slice(0, end), /<!--[\s\S]*?-->/g), /\{\{[\s\S]*?\}\}/g);
  const findings = [];
  for (const match of template.matchAll(/>([^<>]+)</g)) {
    const text = match[1].trim();
    const offset = match.index + 1 + match[1].indexOf(text);
    if (offset < start || !letterPattern.test(text)) continue;
    if (ignoredTemplateTexts.some((entry) => entry.text === text)) continue;
    findings.push({ line: lineOf(source, offset), text });
  }
  const attributePattern = new RegExp(`\\s(?:${textAttributes.join("|")})="([^"]*)"`, "g");
  for (const match of template.matchAll(attributePattern)) {
    if (match.index < start || !letterPattern.test(match[1])) continue;
    findings.push({ line: lineOf(source, match.index), text: match[1] });
  }
  return findings;
}

function isSentence(text) {
  if (!letterPattern.test(text)) return false;
  if (accentedLetterPattern.test(text)) return true;
  return /\s/.test(text.trim()) && !text.split(/\s+/).every((token) => technicalTokenPattern.test(token));
}

function findScriptTexts(source, isVueFile) {
  const code = isVueFile
    ? [...source.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((match) => ({
        text: match[1],
        offset: match.index + match[0].indexOf(match[1]),
      }))
    : [{ text: source, offset: 0 }];
  const findings = [];
  for (const block of code) {
    const clean = blankOut(blankOut(block.text, /\/\*[\s\S]*?\*\//g), /(^|[^:"'`])\/\/[^\n]*/g);
    clean.split("\n").forEach((line, index) => {
      if (ignoredScriptLinePatterns.some((entry) => entry.pattern.test(line))) return;
      for (const match of line.matchAll(/"([^"\\\n]*)"|'([^'\\\n]*)'|`([^`\\\n]*)`/g)) {
        const text = match[1] ?? match[2] ?? match[3];
        const stripped = text.replace(/\$\{[^}]*\}/g, "");
        if (isSentence(stripped)) {
          findings.push({ line: lineOf(source, block.offset) + index, text });
        }
      }
    });
  }
  return findings;
}

const findings = [];
for (const folder of scannedFolders) {
  const path = join(rootFolder, folder);
  if (!statSync(path, { throwIfNoEntry: false })?.isDirectory()) continue;
  for (const file of listFiles(path)) {
    const source = readSource(file);
    const isVueFile = file.endsWith(".vue");
    const found = [...(isVueFile ? findTemplateTexts(source) : []), ...findScriptTexts(source, isVueFile)];
    for (const finding of found) findings.push(`${relative(".", file)}:${finding.line}: ${finding.text}`);
  }
}

for (const finding of findings) console.log(finding);
if (findings.length > 0) {
  console.log(`${findings.length} finding(s)`);
  process.exit(1);
}
console.log("OK: no hard-coded interface text");
