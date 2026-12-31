#!/usr/bin/env node
// Orchestrator for the checks battery (master prompt §4.9). Usage:
//   node checks/run-all-checks.mjs [--built]
// --built adds the built-artifact assertions (CI passes it after building).
import { spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const built = process.argv.includes("--built") ? ["--built"] : [];

const CHECKS = [
  "check-license-audit.mjs",
  "check-artifact-audit.mjs",
  "check-content-expansion.mjs",
  "check-bundle-budget.mjs",
  "check-offline-fallback.mjs",
  "check-tracker.mjs",
  "check-a11y.mjs",
  "check-embedded-app.mjs",
  "check-simulation.mjs",
];

let failed = 0;
console.log(`Architecture Mastery — checks battery${built.length ? " (--built)" : ""}\n`);
for (const check of CHECKS) {
  console.log(`▶ ${check}`);
  const res = spawnSync(process.execPath, [join(here, check), ...built], { encoding: "utf-8" });
  if (res.stdout?.trim()) console.log(res.stdout.trimEnd());
  if (res.stderr?.trim()) console.error(res.stderr.trimEnd());
  if (res.status !== 0) failed += 1;
  console.log("");
}

if (failed === 0) {
  console.log("✅ ALL CHECKS PASSED — the repository is publishable.");
  process.exit(0);
}
console.error(`❌ ${failed} check(s) failed — fix before publishing.`);
process.exit(1);
