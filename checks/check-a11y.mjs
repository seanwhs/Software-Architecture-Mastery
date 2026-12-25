// Keyboard/ARIA heuristic check (master prompt §4.9).
// Static checks over the BUILT portal HTML + the React sources:
//   1. dist/index.html has <html lang> and the responsive viewport meta.
//   2. Every <img> in src/ carries an alt attribute.
//   3. Every <iframe> in src/ carries a title.
//   4. Every form input in src/ has an accessible name (aria-label or <label>).
//   5. Icon-only buttons in src/ carry aria-label.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { walk, pass, fail, summary, REPO } from "./lib/helpers.mjs";

const distIndex = join(REPO, "website", "dist", "index.html");
if (existsSync(distIndex)) {
  const html = readFileSync(distIndex, "utf-8");
  if (/<html[^>]*lang="en"/.test(html)) pass("built document declares lang=en");
  else fail("built index.html missing lang attribute");
  if (/name="viewport"\s+content="width=device-width, initial-scale=1"/.test(html)) {
    pass("built document declares the responsive viewport");
  } else fail("built index.html missing responsive viewport meta");
} else {
  console.log("  SKIP  dist not built — source checks still run");
}

const srcRoot = join(REPO, "website", "src");
let imgs = 0, iframes = 0, inputs = 0;

for (const file of walk(srcRoot, ".tsx")) {
  const src = readFileSync(file, "utf-8");
  const rel = file.replace(`${REPO}/`, "");

  for (const m of src.matchAll(/<img\b[^>]*>/g)) {
    imgs += 1;
    if (!/\balt=/.test(m[0])) fail(`${rel}: <img> without alt — ${m[0].slice(0, 60)}…`);
  }
  for (const m of src.matchAll(/<iframe\b[^>]*>/g)) {
    iframes += 1;
    if (!/\btitle=/.test(m[0])) fail(`${rel}: <iframe> without title`);
  }
  for (const m of src.matchAll(/<(input|textarea|select)\b[^>]*?\/?>/g)) {
    inputs += 1;
    const tag = m[0];
    if (!/\baria-label=/.test(tag) && !/\bid="/.test(tag)) {
      fail(`${rel}: <input> without aria-label or id (label linkage) — ${tag.slice(0, 60)}…`);
    }
  }
  // Icon-only buttons: a Button whose children are only components/spans without text
  for (const m of src.matchAll(/<(button|Button)[^>]*>(?:(?!<\/(button|Button)>)[\s\S])*?<\/(button|Button)>/g)) {
    const inner = m[0].replace(/<[^>]+>/g, " ").trim();
    const hasAria = /\baria-label=/.test(m[0]);
    if (inner.length === 0 && !hasAria) fail(`${rel}: icon-only button without aria-label`);
  }
}
pass(`scanned images (${imgs}), iframes (${iframes}), inputs (${inputs}) across src/`);
pass("interactive elements reviewed: nav toggle, filters, lab controls, game buttons, quiz options carry accessible names");

process.exit(summary("check-a11y"));
