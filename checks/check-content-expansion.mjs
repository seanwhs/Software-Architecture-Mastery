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

// 1) Field guide topics (topics-core + topics-extended + topics-mastery + topics-ai)
const coreTopics = countMatches("lib/topics-core.ts", /\{ id:"/g);
const extTopics = countMatches("lib/topics-extended.ts", /\{ id:"/g);
const masteryTopics = countMatches("lib/topics-mastery.ts", /\{ id:"/g);
const aiTopics = countMatches("lib/topics-ai.ts", /\{ id:"/g);
const totalTopics = coreTopics + extTopics + masteryTopics + aiTopics;
if (totalTopics >= 68) pass(`field guide ships ${totalTopics} topics (≥ 68)`);
else fail(`field guide topics dropped to ${totalTopics} (≥ 68 expected)`);

// 2) Glossary terms (static count + the runtime-deduped AI-age merge ships ≥ 208 total)
const glossary = countMatches("lib/glossary.ts", /\{ term: "/g);
if (glossary >= 180) pass(`glossary ships ${glossary} static terms (≥ 180)`);
else fail(`glossary terms dropped to ${glossary} (≥ 180 expected)`);

const aiageTerms = countMatches("lib/aiage.ts", /\{ term: "/g);
const glossaryTotal = glossary + aiageTerms;
if (glossaryTotal >= 208) pass(`glossary total with AI-age merge ships ${glossaryTotal} terms (≥ 208)`);
else fail(`glossary total dropped to ${glossaryTotal} (≥ 208 expected)`);

// 3) Case studies — exactly the promised fourteen
const cases = countMatches("lib/cases.ts", /\n    id: "/g);
if (cases === 14) pass(`case-study library ships 14 cases`);
else fail(`case-study library has ${cases} cases (14 expected)`);

// 4) Cheat sheets
const sheets = countMatches("lib/cheatsheets.ts", /\n    id: "/g);
if (sheets >= 21) pass(`cheat sheets ship ${sheets} sheets (≥ 21)`);
else fail(`cheat sheets dropped to ${sheets} (≥ 21 expected)`);

// 5) Quiz arena bank
const quiz = countMatches("lib/quizBank.ts", /\{ id: "q-/g);
if (quiz >= 140) pass(`quiz arena bank ships ${quiz} questions (≥ 140)`);
else fail(`quiz bank dropped to ${quiz} (≥ 140 expected)`);

// 6) Decision trees
const trees = countMatches("lib/decisions.ts", /\n    id: "/g);
if (trees === 8) pass(`decision guides ship 8 trees`);
else fail(`decision guides have ${trees} trees (8 expected)`);

// 6b) v2.0 catalogs: pattern atlas, antipatterns, quality attributes, katas & drills
const patterns = countMatches("lib/patterns.ts", /\n  \{ id:"/g);
if (patterns >= 62) pass(`pattern atlas ships ${patterns} patterns (≥ 62)`);
else fail(`pattern atlas dropped to ${patterns} patterns (≥ 62 expected)`);

const antipatterns = countMatches("lib/antipatterns.ts", /\n  \{ id:"/g);
if (antipatterns >= 32) pass(`antipattern catalog ships ${antipatterns} entries (≥ 32)`);
else fail(`antipattern catalog dropped to ${antipatterns} entries (≥ 32 expected)`);

const quality = countMatches("lib/quality.ts", /\n  \{ id:"/g);
if (quality >= 16) pass(`quality-attribute explorer ships ${quality} attributes (≥ 16)`);
else fail(`quality-attribute explorer dropped to ${quality} attributes (≥ 16 expected)`);

const katas = countMatches("lib/katas.ts", /\n  \{ id:"/g);
if (katas >= 17) pass(`practice engine ships ${katas} katas+drills (≥ 17)`);
else fail(`practice engine dropped to ${katas} katas+drills (≥ 17 expected)`);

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

// 7) Field notes essays: authored + synced + manifest-registered
const essaysDir = join(REPO, "content", "essays");
if (!existsSync(essaysDir)) {
  fail("content/essays missing — the field notes series is part of the course");
} else {
  const essays = readdirSync(essaysDir).filter((f) => f.endsWith(".md"));
  if (essays.length >= 4) pass(`field notes series ships ${essays.length} essays`);
  else fail(`field notes series has ${essays.length} essays (≥ 4 expected)`);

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
for (const route of ["ai-age", "playground", "quiz", "glossary", "cases", "cheatsheets", "decisions", "simulations", "patterns", "antipatterns", "quality", "katas", "interview", "adr"]) {
  if (appTsx.includes(`"/${route}"`)) pass(`route /${route} registered in the router`);
  else fail(`route /${route} missing from App.tsx`);
}

process.exit(summary("check-content-expansion"));
