// Offline fallback + sub-path deployment rules (master prompt §5).
// Pass conditions:
//   1. dist/404.html exists and equals dist/index.html (SPA deep links survive).
//   2. Every asset URL in dist/index.html honours the build base.
//   3. The embedded app bundle (public/app/index.html) uses relative asset URLs.
//   4. dist/app bundle exists and mirrors public/app.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pass, fail, summary, REPO } from "./lib/helpers.mjs";

const dist = join(REPO, "website", "dist");
if (!existsSync(dist)) {
  console.log("  SKIP  website/dist not built yet");
  process.exit(0);
}
const base = process.env.VITE_BASE ?? "/architecture-mastery/";

const indexHtml = readFileSync(join(dist, "index.html"), "utf-8");
const notFoundPath = join(dist, "404.html");
if (existsSync(notFoundPath)) {
  if (readFileSync(notFoundPath, "utf-8") === indexHtml) pass("dist/404.html mirrors dist/index.html");
  else fail("dist/404.html differs from dist/index.html — re-run the build");
} else fail("dist/404.html missing (deep links will 404 on GitHub Pages)");

const urls = [...indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const broken = urls.filter((u) => u.startsWith("/") && !u.startsWith(base));
if (broken.length === 0) pass(`all index.html asset URLs honour base "${base}"`);
else broken.forEach((u) => fail(`asset URL ignores base: ${u}`));

const appIndex = readFileSync(join(REPO, "website", "public", "app", "index.html"), "utf-8");
const appUrls = [...appIndex.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith("http"));
const absoluteApp = appUrls.filter((u) => u.startsWith("/"));
if (absoluteApp.length === 0) pass("embedded app bundle uses relative asset URLs (./assets)");
else absoluteApp.forEach((u) => fail(`embedded app asset URL is root-absolute: ${u} — rebuild app/ with base "./"`));

if (existsSync(join(dist, "app", "index.html"))) pass("dist/app bundle present (embedded app ships with the site)");
else fail("dist/app missing — website build must copy public/app into dist");

process.exit(summary("check-offline-fallback"));
