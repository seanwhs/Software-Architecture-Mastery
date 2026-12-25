// Embedded app smoke check (master prompt §4.9).
// Pass conditions:
//   1. website/public/app/index.html exists and references only relative assets.
//   2. Every referenced asset exists and is non-empty.
//   3. The app's own quality gates pass: npm run check in app/ (typecheck,
//      boundaries lint, 48 tests, build).
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { existsNonEmpty, pass, fail, summary, REPO } from "./lib/helpers.mjs";

const appIndex = join(REPO, "website", "public", "app", "index.html");
if (!existsNonEmpty(appIndex)) {
  fail("website/public/app/index.html missing — build app/ first (cd app && npm run build)");
  process.exit(summary("check-embedded-app"));
}
const html = readFileSync(appIndex, "utf-8");
const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
  .filter((u) => !u.startsWith("http") && !u.startsWith("#"));
const absolute = urls.filter((u) => u.startsWith("/"));
if (absolute.length === 0) pass("app index.html references only relative asset URLs");
else absolute.forEach((u) => fail(`app asset URL is root-absolute: ${u}`));

let allAssets = true;
for (const u of urls) {
  const p = join(dirname(appIndex), u.replace(/^\.\//, ""));
  if (!existsNonEmpty(p)) { allAssets = false; fail(`app asset missing: ${u}`); }
}
if (allAssets) pass(`all ${urls.length} referenced app assets present`);

console.log("  … running app quality gates (typecheck + boundaries lint + tests + build) — may take a minute");
const run = spawnSync("npm", ["run", "check"], { cwd: join(REPO, "app"), encoding: "utf-8", shell: true });
if (run.status === 0) pass("app/ npm run check — typecheck, lint, 48 tests, build all green");
else {
  fail(`app/ npm run check exited ${run.status}`);
  console.error((run.stdout ?? "").split("\n").slice(-15).join("\n"));
  console.error((run.stderr ?? "").split("\n").slice(-10).join("\n"));
}

process.exit(summary("check-embedded-app"));
