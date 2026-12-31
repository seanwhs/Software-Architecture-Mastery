// Syncs course content from the repository into website/public so the portal
// serves exactly what the repo ships (run: npm run sync).
import { cpSync, mkdirSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)); // website/scripts
const website = join(here, "..");
const repo = join(website, "..");
const pub = join(website, "public");

const mk = (p) => mkdirSync(p, { recursive: true });
mk(join(pub, "content", "books"));
mk(join(pub, "content", "workbook"));
mk(join(pub, "content", "guides"));
mk(join(pub, "content", "tutorials"));
mk(join(pub, "content", "essays"));
mk(join(pub, "art", "diagrams"));
mk(join(pub, "art", "cartoons"));
mk(join(pub, "data"));
mk(join(pub, "downloads"));
mk(join(pub, "hljs"));

cpSync(join(repo, "content", "book"), join(pub, "content", "books"), { recursive: true });
cpSync(join(repo, "content", "essays"), join(pub, "content", "essays"), { recursive: true });
cpSync(join(repo, "content", "workbook"), join(pub, "content", "workbook"), { recursive: true });
cpSync(join(repo, "content", "student", "student.md"), join(pub, "content", "guides", "student-guide.md"));
cpSync(join(repo, "content", "trainer", "trainer.md"), join(pub, "content", "guides", "trainer-guide.md"));

const tutDir = join(repo, "tutorials");
if (existsSync(tutDir)) {
  for (const f of readdirSync(tutDir).filter((f) => f.endsWith(".md"))) {
    cpSync(join(tutDir, f), join(pub, "content", "tutorials", f));
  }
}

cpSync(join(repo, "assets", "diagrams"), join(pub, "art", "diagrams"), { recursive: true });
cpSync(join(repo, "assets", "cartoons"), join(pub, "art", "cartoons"), { recursive: true });
cpSync(join(repo, "content", "problem-bank.json"), join(pub, "data", "problem-bank.json"));

for (const pdf of [
  "books/main-book.pdf", "books/companion-workbook.pdf",
  "books/book-update-supplement.pdf", "books/workbook-update-supplement.pdf",
  "training/slide-deck.pdf", "training/trainer-guide.pdf", "training/student-guide.pdf",
  "training/trainer-guide-update.pdf", "training/student-guide-update.pdf", "training/tutorial-track-update.pdf",
]) {
  const src = join(repo, pdf);
  if (existsSync(src)) cpSync(src, join(pub, "downloads", pdf.split("/").pop() ?? "download.pdf"));
}

// highlight.js theme for the reader (copied from node_modules at sync time)
const hljsDir = join(website, "node_modules", "@highlightjs", "cdn-assets");
const hljsAlt = join(website, "node_modules", "highlight.js");
const target = join(pub, "hljs", "github-dark.min.css");
if (existsSync(hljsDir)) {
  cpSync(join(hljsDir, "styles", "github-dark.min.css"), target);
} else if (existsSync(join(hljsAlt, "styles", "github-dark.min.css"))) {
  cpSync(join(hljsAlt, "styles", "github-dark.min.css"), target);
} else {
  // graceful fallback: an empty theme file — code renders with base styling
  writeFileSync(target, "/* highlight theme placeholder (node_modules not synced) */\n");
}

console.log("✅ content synced into website/public");
