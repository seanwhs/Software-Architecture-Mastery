// StackTown simulation check (master prompt §4.9).
// Bundles the SHIPPED engine (website/src/game/engine.ts) and asserts the
// documented scoring properties with fixed placements.
// Pass conditions: determinism, cache lowers p95, overspend fails, missing
// pieces fail, and the three documented winning towns pass their SLOs.
import { execFileSync } from "node:child_process";
import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pass, fail, summary, REPO } from "./lib/helpers.mjs";

const src = join(REPO, "website", "src", "game", "engine.ts");
const esbuild = join(REPO, "website", "node_modules", ".bin", "esbuild");
if (!existsSync(esbuild)) {
  console.log("  SKIP  esbuild not installed yet (cd website && npm ci)");
  process.exit(0);
}
const out = join(mkdtempSync(join(tmpdir(), "stacktown-check-")), "engine.mjs");
execFileSync(esbuild, [src, "--format=esm", "--outfile=" + out], { stdio: "pipe" });
const engine = await import(out);

const { SCENARIOS, evaluate, NODE_META } = engine;
const town = (kinds) => kinds.map((kind, i) => ({ id: `p${i}`, kind, col: i % 5, row: Math.floor(i / 5) }));
const byId = (id) => SCENARIOS.find((s) => s.id === id);

// 1) Determinism
const s0 = byId("launch-day");
const launchTown = town(["gateway", "gateway", "service", "service", "queue", "database"]);
const r1 = evaluate(s0, launchTown);
const r2 = evaluate(s0, launchTown);
if (r1.p95 === r2.p95 && r1.availability === r2.availability && r1.passed === r2.passed) {
  pass("scoring is deterministic (same placements → same result)");
} else fail("scoring is not deterministic");

// 2) The documented Launch Day town passes
// (2× gateway, 2× service, a queue for the read spike, one database)
if (r1.passed && r1.p95 <= s0.slo.p95 && r1.availability >= s0.slo.availability && r1.withinBudget) {
  pass(`Launch Day town passes (p95 ${r1.p95} ms, availability ${r1.availability}%, spend ${r1.spent}/${s0.budget})`);
} else fail(`documented Launch Day town failed: ${JSON.stringify(r1.messages)}`);

// 3) A cache lowers p95 on the same topology
const withCache = evaluate(s0, town(["gateway", "gateway", "service", "service", "cache", "database", "queue"]));
if (withCache.p95 < r1.p95) pass(`cache lowers p95 (${r1.p95} → ${withCache.p95} ms)`);
else fail("cache did not lower p95");

// 4) Overspending fails even with good SLOs
const goldPlated = town(["gateway", "gateway", "gateway", "service", "service", "service", "cache", "cache", "database", "replica", "cdn", "queue"]);
const rGold = evaluate(s0, goldPlated);
if (!rGold.withinBudget && !rGold.passed) pass("overspending the budget is a fail");
else fail("overspend did not fail");

// 5) Missing pieces fail
const noGateway = evaluate(s0, town(["service", "database"]));
const noDb = evaluate(s0, town(["gateway", "service"]));
if (!noGateway.passed && !noDb.passed && noGateway.availability === 0) {
  pass("incomplete request paths fail (no gateway / no database)");
} else fail("incomplete request path did not fail");

// 6) Region Outage without a replica misses availability; with one it can pass
const outage = byId("region-outage");
const noReplica = evaluate(outage, town(["gateway", "gateway", "service", "service", "database", "cdn"]));
const withReplica = evaluate(outage, town(["gateway", "gateway", "service", "service", "database", "replica", "cdn"]));
if (noReplica.availability < outage.slo.availability) pass("region outage without a replica misses the availability SLO");
else fail("outage without replica unexpectedly met the availability SLO");
if (withReplica.passed) pass(`region outage town passes with replica + CDN (p95 ${withReplica.p95} ms, availability ${withReplica.availability}%)`);
else fail(`documented outage town failed: ${JSON.stringify(withReplica.messages)}`);

// 7) Report Rush needs the cache
const rush = byId("report-rush");
const noCache = evaluate(rush, town(["gateway", "gateway", "service", "service", "database"]));
const withCacheRush = evaluate(rush, town(["gateway", "gateway", "service", "service", "cache", "database"]));
if (noCache.messages.some((m) => m.includes("no cache")) || !noCache.passed) pass("report rush without a cache is penalised or fails");
else fail("report rush without cache unexpectedly passed");
if (withCacheRush.passed) pass(`report rush town passes with cache (p95 ${withCacheRush.p95} ms)`);
else fail(`documented report-rush town failed: ${JSON.stringify(withCacheRush.messages)}`);

// 8) Cost table is the game's budget arithmetic
const totalCost = (kinds) => kinds.reduce((s, k) => s + NODE_META[k].cost, 0);
if (totalCost(["gateway", "service", "database"]) === 6 && totalCost(["cdn"]) === 1) {
  pass("component cost table matches the documented budget arithmetic");
} else fail("component cost table drifted from documentation");

process.exit(summary("check-simulation"));
