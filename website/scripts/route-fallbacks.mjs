// GitHub Pages only honours dist/404.html for unmatched paths — it serves the
// SPA shell at HTTP 404, so direct loads of deep links (/lab, /books/ch05,
// /tutorials/part-10-…) render but the console logs a 404. This step emits a
// real index.html per known route after the build, so every first-class page
// loads with HTTP 200 on Pages. Unknown paths still fall through to 404.html.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)); // website/scripts
const website = join(here, "..");
const dist = join(website, "dist");
const pub = join(website, "public");
const index = readFileSync(join(dist, "index.html"), "utf8");

if (!index.includes("assets/index-")) throw new Error("dist/index.html missing base-resolved assets — build first?");

/** Doc ids the Reader/Tutorials routes accept, derived from public/content (the synced source of truth). */
function contentIds(sub) {
  const dir = join(pub, "content", sub);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, ""));
}

const routes = [
  // one-page routes
  "books", "tutorials", "architecture", "training", "lab", "game", "library", "tracker", "about",
  // v3.0 — the Age of AI wing (merged "Architecture First" site)
  "ai-age",
  // v4.0 — the Field Ops wing (architecture in production)
  "ops",
  // expansion routes
  "playground", "quiz", "glossary", "cases", "cheatsheets", "decisions",
  // v2.0 expansion routes
  "simulations", "patterns", "antipatterns", "quality", "katas", "interview", "adr",
  // /books/:docId — chapters, appendices, workbook modules, guides (all Reader documents)
  ...contentIds("books").map((id) => `books/${id}`),
  ...contentIds("workbook").map((id) => `books/${id}`),
  ...contentIds("guides").map((id) => `books/${id}`),
  ...contentIds("essays").map((id) => `books/${id}`),
  // /tutorials/:partId
  ...contentIds("tutorials").map((id) => `tutorials/${id}`),
];

// /content, /downloads, /app, /art, /data, /hljs are real file trees — the
// route list above never collides (all routes are books/ | tutorials/ | <word>).
let emitted = 0;
for (const r of routes) {
  const file = join(dist, r, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, index);
  emitted += 1;
}

console.log(`✅ ${emitted} route fallbacks emitted (direct page loads answer HTTP 200 on Pages)`);
