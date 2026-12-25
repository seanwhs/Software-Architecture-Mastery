// Mastery tracker round-trip check (master prompt §4.9).
// Bundles the SHIPPED module (website/src/lib/tracker.ts) with esbuild and
// exercises it in Node: save → export → wipe → import/merge → assert.
// Pass conditions: schema version, round-trip equality, merge semantics,
// progress computation.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pass, fail, summary, REPO } from "./lib/helpers.mjs";

const src = join(REPO, "website", "src", "lib", "tracker.ts");
const esbuild = join(REPO, "website", "node_modules", ".bin", "esbuild");
if (!existsSync(esbuild)) {
  console.log("  SKIP  esbuild not installed yet (cd website && npm ci)");
  process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), "tracker-check-"));
const out = join(tmp, "tracker.mjs");
execFileSync(esbuild, [src, "--format=esm", "--outfile=" + out], { stdio: "pipe" });
const t = await import(out);

class MemoryStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.get(k) ?? null; }
  setItem(k, v) { this.map.set(k, String(v)); }
  removeItem(k) { this.map.delete(k); }
}

// 1) Fresh schema
const fresh = t.loadTracker(new MemoryStorage());
if (fresh.version === 1 && Object.keys(fresh.visited).length === 0 && Array.isArray(fresh.game.scenariosPassed)) {
  pass("fresh tracker schema (version 1, empty maps)");
} else fail("unexpected fresh tracker schema");

// 2) Mutations persist and round-trip through export → fresh storage → import
const a = new MemoryStorage();
t.saveTracker(a, t.recordScenario(a, "launch-day"));
t.saveTracker(a, t.markLab(a, "/books/wb-m1", true));
t.saveTracker(a, t.markVisited(a, "/books/ch05"));
t.saveTracker(a, t.recordSelfCheck(a, "M1", true));
t.saveTracker(a, t.recordSelfCheck(a, "M1", false));
const exported = t.exportTracker(t.loadTracker(a));

const b = new MemoryStorage();
const imported = t.importTracker(t.loadTracker(b), exported);
const round = JSON.parse(t.exportTracker(imported));
const orig = JSON.parse(exported);
const sameVisited = JSON.stringify(round.visited) === JSON.stringify(orig.visited);
const sameLabs = round.labs["/books/wb-m1"]?.done === true;
const sameGame = round.game.scenariosPassed.includes("launch-day");
const sameSelf = round.selfCheck.M1?.attempts === 2 && round.selfCheck.M1?.correct === 1;
if (sameVisited && sameLabs && sameGame && sameSelf) {
  pass("export → wipe → import round-trip preserves visited, labs, scenarios, self-check");
} else fail(`round-trip mismatch (visited=${sameVisited} labs=${sameLabs} game=${sameGame} self=${sameSelf})`);

// 3) Merge semantics: existing state is not lost; union of scenarios
const c = new MemoryStorage();
t.saveTracker(c, t.markVisited(c, "/game"));
const merged = t.importTracker(t.loadTracker(c), exported);
if (merged.visited["/game"] && merged.visited["/books/ch05"]) {
  pass("import merges with existing state (no data loss)");
} else fail("import lost pre-existing state");

// 4) Progress computation
const prog = t.moduleProgress(t.loadTracker(a), "M1");
if (prog.percent > 0 && prog.percent <= 100) {
  pass(`moduleProgress computes a bounded percentage (M1 → ${prog.percent}%)`);
} else fail(`moduleProgress out of range: ${JSON.stringify(prog)}`);

// 5) Corrupt payload does not crash the portal
const d = new MemoryStorage();
d.setItem(t.TRACKER_KEY, "{not json at all");
const recovered = t.loadTracker(d);
if (recovered.version === 1) pass("corrupt localStorage payload recovers to a fresh tracker");
else fail("corrupt payload did not recover");

process.exit(summary("check-tracker"));
