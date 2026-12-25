// Shared helpers for the checks battery (plain Node, zero dependencies).
import { existsSync, statSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export function existsNonEmpty(p) {
  try {
    return existsSync(p) && statSync(p).size > 0;
  } catch {
    return false;
  }
}

export function walk(dir, ext) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, name.name);
    if (name.isDirectory()) out.push(...walk(full, ext));
    else if (!ext || name.name.endsWith(ext)) out.push(full);
  }
  return out;
}

let failures = 0;
export function pass(msg) { console.log(`  PASS  ${msg}`); }
export function fail(msg) { console.error(`  FAIL  ${msg}`); failures += 1; }
export function skip(msg) { console.log(`  SKIP  ${msg} (not fatal — run with the artefacts present)`);
}
export function summary(name) {
  if (failures === 0) { console.log(`✅ ${name}: all pass conditions met`); return 0; }
  console.error(`❌ ${name}: ${failures} condition(s) failed`); return 1;
}
