// Content expansion audit: the growth added to the portal must ship intact.
// Static density checks over the expanded data modules + essay pipeline, so a
// refactor or sync regression fails loudly instead of silently shrinking the
// catalogue. Thresholds are the minimum promised by the README.
import { readdirSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pass, fail, summary, REPO } from "./lib/helpers.mjs";

const src = join(REPO, "website", "src");
const countMatches = (file, re) => {
  const text = readFileSync(join(src, file), "utf-8");
  return [...text.matchAll(re)].length;
};

// 1) Field guide topics (topics-core + topics-extended + topics-mastery + topics-ai + topics-ops)
const coreTopics = countMatches("lib/topics-core.ts", /\{ id:"/g);
const extTopics = countMatches("lib/topics-extended.ts", /\{ id:"/g);
const masteryTopics = countMatches("lib/topics-mastery.ts", /\{ id:"/g);
const aiTopics = countMatches("lib/topics-ai.ts", /\{ id:"/g);
const opsTopics = countMatches("lib/topics-ops.ts", /\{ id:"/g);
const totalTopics = coreTopics + extTopics + masteryTopics + aiTopics + opsTopics;
if (totalTopics >= 90) pass(`field guide ships ${totalTopics} topics (≥ 90)`);
else fail(`field guide topics dropped to ${totalTopics} (≥ 90 expected)`);

// 2) Glossary terms (static count + the runtime-deduped AI-age & Field Ops merges ship ≥ 250 total)
const glossary = countMatches("lib/glossary.ts", /\{ term: "/g);
if (glossary >= 180) pass(`glossary ships ${glossary} static terms (≥ 180)`);
else fail(`glossary terms dropped to ${glossary} (≥ 180 expected)`);

const aiageTerms = countMatches("lib/aiage.ts", /\{ term: "/g);
const opsTerms = countMatches("lib/ops.ts", /\{ term: "/g);
const glossaryTotal = glossary + aiageTerms + opsTerms;
if (glossaryTotal >= 250) pass(`glossary total with AI-age + Field Ops merges ships ${glossaryTotal} terms (≥ 250)`);
else fail(`glossary total dropped to ${glossaryTotal} (≥ 250 expected)`);

// 3) Case studies — exactly the promised eighteen
const cases = countMatches("lib/cases.ts", /\n    id: "/g);
if (cases === 18) pass(`case-study library ships 18 cases`);
else fail(`case-study library has ${cases} cases (18 expected)`);

// 4) Cheat sheets
const sheets = countMatches("lib/cheatsheets.ts", /\n    id: "/g);
if (sheets >= 28) pass(`cheat sheets ship ${sheets} sheets (≥ 28)`);
else fail(`cheat sheets dropped to ${sheets} (≥ 28 expected)`);

// 5) Quiz arena bank
const quiz = countMatches("lib/quizBank.ts", /\{ id: "q-/g);
if (quiz >= 212) pass(`quiz arena bank ships ${quiz} questions (≥ 212)`);
else fail(`quiz bank dropped to ${quiz} (≥ 212 expected)`);

// 6) Decision trees
const trees = countMatches("lib/decisions.ts", /\n    id: "/g);
if (trees >= 12) pass(`decision guides ship ${trees} trees (≥ 12)`);
else fail(`decision guides have ${trees} trees (≥ 12 expected)`);

// 6b) v2.0 catalogs: pattern atlas, antipatterns, quality attributes, katas & drills
const patterns = countMatches("lib/patterns.ts", /\n  \{ id:"/g);
if (patterns >= 80) pass(`pattern atlas ships ${patterns} patterns (≥ 80)`);
else fail(`pattern atlas dropped to ${patterns} patterns (≥ 80 expected)`);

const antipatterns = countMatches("lib/antipatterns.ts", /\n  \{ id:"/g);
if (antipatterns >= 44) pass(`antipattern catalog ships ${antipatterns} entries (≥ 44)`);
else fail(`antipattern catalog dropped to ${antipatterns} entries (≥ 44 expected)`);

const quality = countMatches("lib/quality.ts", /\n  \{ id:"/g);
if (quality >= 16) pass(`quality-attribute explorer ships ${quality} attributes (≥ 16)`);
else fail(`quality-attribute explorer dropped to ${quality} attributes (≥ 16 expected)`);

const katas = countMatches("lib/katas.ts", /\n  \{ id:"/g);
if (katas >= 23) pass(`practice engine ships ${katas} katas+drills (≥ 23)`);
else fail(`practice engine dropped to ${katas} katas+drills (≥ 23 expected)`);

// 6c) v3.0 — the Age of AI wing: the merged manifesto must ship intact
const aiagePrinciples = countMatches("lib/aiage.ts", /\{ id: "p\d+"/g);
if (aiagePrinciples >= 12) pass(`Age of AI ships ${aiagePrinciples} principles (≥ 12)`);
else fail(`Age of AI principles dropped to ${aiagePrinciples} (≥ 12 expected)`);

const aiageFailures = countMatches("lib/aiage.ts", /\{ id: "f\d+"/g);
if (aiageFailures >= 14) pass(`Age of AI ships ${aiageFailures} sourced failures (≥ 14)`);
else fail(`Age of AI failures dropped to ${aiageFailures} (≥ 14 expected)`);

const aiageWins = countMatches("lib/aiage.ts", /\{ id: "w\d+"/g);
if (aiageWins >= 12) pass(`Age of AI ships ${aiageWins} sourced wins (≥ 12)`);
else fail(`Age of AI wins dropped to ${aiageWins} (≥ 12 expected)`);

const aiageUseCases = countMatches("lib/aiage.ts", /\{ id: "u\d+"/g);
if (aiageUseCases >= 12) pass(`Age of AI ships ${aiageUseCases} sector use cases (≥ 12)`);
else fail(`Age of AI use cases dropped to ${aiageUseCases} (≥ 12 expected)`);

const aiageOwasp = countMatches("lib/aiage.ts", /\{ id: "LLM\d+/g);
if (aiageOwasp === 10) pass(`Age of AI maps all 10 OWASP LLM risks to controls`);
else fail(`Age of AI OWASP table has ${aiageOwasp} rows (10 expected)`);

const aiagePatterns = countMatches("lib/aiage.ts", /\{ id: "(chaining|routing|parallelization|orchestrator-workers|evaluator-optimizer|autonomous)"/g);
if (aiagePatterns >= 6) pass(`Age of AI ships ${aiagePatterns} agent workflow patterns (≥ 6)`);
else fail(`Age of AI workflow patterns dropped to ${aiagePatterns} (≥ 6 expected)`);

const aiageLadder = countMatches("lib/aiage.ts", /\{ level: "L\d"/g);
if (aiageLadder === 6) pass(`autonomy ladder ships 6 rungs (L0–L5)`);
else fail(`autonomy ladder has ${aiageLadder} rungs (6 expected)`);

// 6d) v4.0 — the Field Ops wing: the run-half must ship intact
const opsPrinciples = countMatches("lib/ops.ts", /\{ id: "op\d+"/g);
if (opsPrinciples >= 12) pass(`Field Ops ships ${opsPrinciples} principles (≥ 12)`);
else fail(`Field Ops principles dropped to ${opsPrinciples} (≥ 12 expected)`);

const opsIncidents = countMatches("lib/ops.ts", /\{ id: "inc-/g);
if (opsIncidents === 12) pass(`Field Ops ships 12 sourced incidents`);
else fail(`Field Ops incident library has ${opsIncidents} entries (12 expected)`);

const opsRoles = countMatches("lib/ops.ts", /\{ role: "/g);
if (opsRoles >= 5) pass(`incident playbook ships ${opsRoles} roles (≥ 5)`);
else fail(`incident playbook roles dropped to ${opsRoles} (≥ 5 expected)`);

const opsSev = countMatches("lib/ops.ts", /\{ sev: "SEV-/g);
if (opsSev === 4) pass(`severity matrix ships 4 levels`);
else fail(`severity matrix has ${opsSev} levels (4 expected)`);

const opsGates = countMatches("lib/ops.ts", /\{ gate: "/g);
if (opsGates >= 7) pass(`strangler cutover gates ship ${opsGates} gates (≥ 7)`);
else fail(`cutover gates dropped to ${opsGates} (≥ 7 expected)`);

const opsChecklist = countMatches("lib/ops.ts", /\{ section: "/g);
if (opsChecklist >= 26) pass(`readiness checklist ships ${opsChecklist} items (≥ 26)`);
else fail(`readiness checklist dropped to ${opsChecklist} (≥ 26 expected)`);

const opsSimFns = (readFileSync(join(src, "lib", "ops.ts"), "utf-8").match(/export function (sloBudget|burnRate|burnAlerts|erlangC|headroomVerdict|rolloutModel|unitEconomics|toilBudget)/g) ?? []).length;
if (opsSimFns >= 8) pass(`Field Ops math ships ${opsSimFns} pure functions (≥ 8)`);
else fail(`Field Ops math has ${opsSimFns} exported functions (≥ 8 expected)`);

const opsSources = countMatches("lib/ops.ts", /\n  [a-z0-9]+: \["/g);
if (opsSources >= 15) pass(`Field Ops sources register ${opsSources} references (≥ 15)`);
else fail(`Field Ops sources dropped to ${opsSources} (≥ 15 expected)`);

const opsRoute = readFileSync(join(src, "routes", "Ops.tsx"), "utf-8");
for (const lab of ["slo", "burn", "cap", "rollout", "cost", "toil"]) {
  if (opsRoute.includes(`"${lab}-lab"`) || opsRoute.includes(`id="${lab}-lab"`)) pass(`Field Ops lab "${lab}" present`);
  else fail(`Field Ops lab "${lab}" missing from Ops.tsx`);
}
if (opsRoute.includes("POSTMORTEM_SECTIONS")) pass(`postmortem builder wired to the 8-section template`);
else fail(`postmortem builder missing from Ops.tsx`);

// 7) Field notes essays: authored + synced + manifest-registered
const essaysDir = join(REPO, "content", "essays");
if (!existsSync(essaysDir)) {
  fail("content/essays missing — the field notes series is part of the course");
} else {
  const essays = readdirSync(essaysDir).filter((f) => f.endsWith(".md"));
  if (essays.length >= 14) pass(`field notes series ships ${essays.length} essays`);
  else fail(`field notes series has ${essays.length} essays (≥ 14 expected)`);

  const pubEssays = join(REPO, "website", "public", "content", "essays");
  const synced = existsSync(pubEssays) ? readdirSync(pubEssays).filter((f) => f.endsWith(".md")).length : 0;
  if (synced >= essays.length) pass(`essays synced into website/public (${synced} files)`);
  else fail(`essays not synced into website/public (run: cd website && npm run sync)`);

  const manifest = readFileSync(join(src, "lib", "content.ts"), "utf-8");
  const registered = essays.every((f) => manifest.includes(f.replace(/\.md$/, "")));
  if (registered) pass("every essay is registered in the reader manifest");
  else fail("an essay is missing from DOCUMENT_MANIFEST — it will not render in the reader");

  const fallbacks = readFileSync(join(REPO, "website", "scripts", "route-fallbacks.mjs"), "utf-8");
  if (fallbacks.includes('contentIds("essays")')) pass("route fallbacks cover the essays");
  else fail("route-fallbacks.mjs does not emit essay deep links");
}

// 8) The expansion routes exist in the router and in the nav
const appTsx = readFileSync(join(src, "App.tsx"), "utf-8");
for (const route of ["ai-age", "ops", "playground", "quiz", "glossary", "cases", "cheatsheets", "decisions", "simulations", "patterns", "antipatterns", "quality", "katas", "interview", "adr"]) {
  if (appTsx.includes(`"/${route}"`)) pass(`route /${route} registered in the router`);
  else fail(`route /${route} missing from App.tsx`);
}
const chromeTsx = readFileSync(join(src, "routes", "chrome.tsx"), "utf-8");
for (const [route, label] of [["/ai-age", "Age of AI"], ["/ops", "Field Ops"]]) {
  if (chromeTsx.includes(`to: "${route}"`) && chromeTsx.includes(label)) pass(`nav carries ${label} (${route})`);
  else fail(`nav is missing ${label} (${route})`);
}

process.exit(summary("check-content-expansion"));
