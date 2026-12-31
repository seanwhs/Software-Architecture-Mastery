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

// 1) Field guide topics (topics-core + topics-extended)
const coreTopics = countMatches("lib/topics-core.ts", /\{ id:"/g);
const extTopics = countMatches("lib/topics-extended.ts", /\{ id:"/g);
if (coreTopics + extTopics >= 30) pass(`field guide ships ${coreTopics + extTopics} topics (≥ 30)`);
else fail(`field guide topics dropped to ${coreTopics + extTopics} (≥ 30 expected)`);

// 2) Glossary terms
const glossary = countMatches("lib/glossary.ts", /\{ term: "/g);
if (glossary >= 100) pass(`glossary ships ${glossary} terms (≥ 100)`);
else fail(`glossary terms dropped to ${glossary} (≥ 100 expected)`);

// 3) Case studies — exactly the promised eight
const cases = countMatches("lib/cases.ts", /\n    id: "/g);
if (cases === 8) pass(`case-study library ships 8 cases`);
else fail(`case-study library has ${cases} cases (8 expected)`);

// 4) Cheat sheets
const sheets = countMatches("lib/cheatsheets.ts", /\n    id: "/g);
if (sheets >= 10) pass(`cheat sheets ship ${sheets} sheets (≥ 10)`);
else fail(`cheat sheets dropped to ${sheets} (≥ 10 expected)`);

// 5) Quiz arena bank
const quiz = countMatches("lib/quizBank.ts", /\{ id: "q-/g);
if (quiz >= 40) pass(`quiz arena bank ships ${quiz} questions (≥ 40)`);
else fail(`quiz bank dropped to ${quiz} (≥ 40 expected)`);

// 6) Decision trees
const trees = countMatches("lib/decisions.ts", /\n    id: "/g);
if (trees === 3) pass(`decision guides ship 3 trees`);
else fail(`decision guides have ${trees} trees (3 expected)`);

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
for (const route of ["playground", "quiz", "glossary", "cases", "cheatsheets", "decisions"]) {
  if (appTsx.includes(`"/${route}"`)) pass(`route /${route} registered in the router`);
  else fail(`route /${route} missing from App.tsx`);
}

process.exit(summary("check-content-expansion"));
