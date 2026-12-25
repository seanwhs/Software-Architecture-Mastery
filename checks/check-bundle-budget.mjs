// Bundle budget fitness function (main book Ch. 3.5 / 7.2).
// Pass conditions: dist JS total ≤ 4 MB; every JS file ≤ 2 MB.
// Requires website/dist (run after npm run build; CI passes --built context).
import { readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fail, pass, summary, REPO } from "./lib/helpers.mjs";

const dist = join(REPO, "website", "dist");
if (!existsSync(dist)) {
  console.log("  SKIP  website/dist not built yet (run: cd website && npm run build)");
  process.exit(0);
}

const TOTAL_BUDGET = 4 * 1024 * 1024;
const FILE_BUDGET = 2 * 1024 * 1024;

const jsFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, name.name);
    if (name.isDirectory()) walk(full);
    else if (name.name.endsWith(".js")) jsFiles.push(full);
  }
};
walk(dist);

const sizes = jsFiles.map((f) => ({ f: f.replace(`${REPO}/`, ""), bytes: statSync(f).size }));
const total = sizes.reduce((s, x) => s + x.bytes, 0);

if (total <= TOTAL_BUDGET) pass(`total JS ${(total / 1024 / 1024).toFixed(2)} MB ≤ 4 MB budget`);
else fail(`total JS ${(total / 1024 / 1024).toFixed(2)} MB exceeds 4 MB budget (raise via ADR, not silently)`);

for (const { f, bytes } of sizes) {
  if (bytes > FILE_BUDGET) fail(`${f} is ${(bytes / 1024 / 1024).toFixed(2)} MB > 2 MB per-file budget`);
  else pass(`${f} ${(bytes / 1024).toFixed(0)} KB`);
}

process.exit(summary("check-bundle-budget"));
