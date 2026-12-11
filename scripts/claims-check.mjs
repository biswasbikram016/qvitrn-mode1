// Fails when a public document uses the gated phrase unless a different
// person has reproduced the rehearsal. A pass from this pipeline is not enough.
// This file is not scanned.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const GATED_PHRASE = "automatic transition";
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SKIP = new Set(["scripts/claims-check.mjs", "scripts/claims-check.test.mjs"]);

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name === "managed") continue;
    const abs = join(dir, name);
    const rel = relative(ROOT, abs);
    if (SKIP.has(rel)) continue;
    const info = statSync(abs);
    if (info.isDirectory()) walk(abs, out);
    else if (/\.(md|html|txt)$/.test(name)) out.push(abs);
  }
}

export function rehearsalRecord(root = ROOT) {
  const path = join(root, "evidence/rehearsal.json");
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

export function rehearsalStatus(root = ROOT) {
  return rehearsalRecord(root)?.status ?? null;
}

// A pass by this account is not an outside reproduction. The gated phrase
// stays closed until a different person has run the rehearsal and the record
// says so. Do not set that field from this pipeline.
export function gatedPhraseAllowed(record = rehearsalRecord()) {
  return record?.status === "pass" && record?.independentReproduction === true;
}

export function claimsProblems(record = rehearsalRecord()) {
  const files = [];
  walk(ROOT, files);
  const hits = [];
  for (const file of files) {
    const text = readFileSync(file, "utf8").toLowerCase();
    if (text.includes(GATED_PHRASE)) hits.push(relative(ROOT, file));
  }
  if (hits.length === 0) return [];
  if (gatedPhraseAllowed(record)) return [];
  return hits.map((file) => `${file} uses the gated phrase before a different person has reproduced the rehearsal`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = claimsProblems();
  if (problems.length) {
    for (const problem of problems) console.error(problem);
    process.exit(1);
  }
  console.log(`claims-check ok (${rehearsalStatus() ?? "no rehearsal record"})`);
}
