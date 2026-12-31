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

// 1) Field guide topics (topics-core + topics-extended + topics-mastery)
const coreTopics = countMatches("lib/topics-core.ts", /\{ id:"/g);
const extTopics = countMatches("lib/topics-extended.ts", /\{ id:"/g);
const masteryTopics = countMatches("lib/topics-mastery.ts", /\{ id:"/g);
const totalTopics = coreTopics + extTopics + masteryTopics;
if (totalTopics >= 60) pass(`field guide ships ${totalTopics} topics (≥ 60)`);
else fail(`field guide topics dropped to ${totalTopics} (≥ 60 expected)`);

// 2) Glossary terms
const glossary = countMatches("lib/glossary.ts", /\{ term: "/g);
if (glossary >= 180) pass(`glossary ships ${glossary} terms (≥ 180)`);
else fail(`glossary terms dropped to ${glossary} (≥ 180 expected)`);

// 3) Case studies — exactly the promised fourteen
const cases = countMatches("lib/cases.ts", /\n    id: "/g);
if (cases === 14) pass(`case-study library ships 14 cases`);
else fail(`case-study library has ${cases} cases (14 expected)`);

// 4) Cheat sheets
const sheets = countMatches("lib/cheatsheets.ts", /\n    id: "/g);
if (sheets >= 17) pass(`cheat sheets ship ${sheets} sheets (≥ 17)`);
else fail(`cheat sheets dropped to ${sheets} (≥ 17 expected)`);

// 5) Quiz arena bank
const quiz = countMatches("lib/quizBank.ts", /\{ id: "q-/g);
if (quiz >= 100) pass(`quiz arena bank ships ${quiz} questions (≥ 100)`);
else fail(`quiz bank dropped to ${quiz} (≥ 100 expected)`);

// 6) Decision trees
const trees = countMatches("lib/decisions.ts", /\n    id: "/g);
if (trees === 6) pass(`decision guides ship 6 trees`);
else fail(`decision guides have ${trees} trees (6 expected)`);

// 6b) v2.0 catalogs: pattern atlas, antipatterns, quality attributes, katas & drills
const patterns = countMatches("lib/patterns.ts", /\n  \{ id:"/g);
if (patterns >= 50) pass(`pattern atlas ships ${patterns} patterns (≥ 50)`);
else fail(`pattern atlas dropped to ${patterns} patterns (≥ 50 expected)`);

const antipatterns = countMatches("lib/antipatterns.ts", /\n  \{ id:"/g);
if (antipatterns >= 24) pass(`antipattern catalog ships ${antipatterns} entries (≥ 24)`);
else fail(`antipattern catalog dropped to ${antipatterns} entries (≥ 24 expected)`);

const quality = countMatches("lib/quality.ts", /\n  \{ id:"/g);
if (quality >= 16) pass(`quality-attribute explorer ships ${quality} attributes (≥ 16)`);
else fail(`quality-attribute explorer dropped to ${quality} attributes (≥ 16 expected)`);

const katas = countMatches("lib/katas.ts", /\n  \{ id:"/g);
if (katas >= 14) pass(`practice engine ships ${katas} katas+drills (≥ 14)`);
else fail(`practice engine dropped to ${katas} katas+drills (≥ 14 expected)`);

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
for (const route of ["playground", "quiz", "glossary", "cases", "cheatsheets", "decisions", "simulations", "patterns", "antipatterns", "quality", "katas", "interview", "adr"]) {
  if (appTsx.includes(`"/${route}"`)) pass(`route /${route} registered in the router`);
  else fail(`route /${route} missing from App.tsx`);
}

process.exit(summary("check-content-expansion"));
