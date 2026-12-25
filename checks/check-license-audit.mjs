// FOSS license audit (master prompt §4.9).
// Pass conditions:
//   1. LICENSE exists and is the MIT license.
//   2. THIRD_PARTY_NOTICES.md exists and names every dependency declared by
//      app/package.json and website/package.json (runtime + dev), plus the
//      document/media toolchain and the CC BY-SA 4.0 doc license.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { existsNonEmpty, pass, fail, summary, REPO } from "./lib/helpers.mjs";

const pkgNames = (rel) => {
  const pkg = JSON.parse(readFileSync(join(REPO, rel), "utf-8"));
  return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
};

const firstSegment = (name) => (name.startsWith("@") ? name.split("/").join("_") : name.split("/")[0]);

if (!existsNonEmpty(join(REPO, "LICENSE"))) fail("LICENSE missing or empty");
else {
  const lic = readFileSync(join(REPO, "LICENSE"), "utf-8");
  if (/MIT License/.test(lic)) pass("LICENSE present (MIT)");
  else fail("LICENSE does not look like the MIT license");
}

const noticesPath = join(REPO, "THIRD_PARTY_NOTICES.md");
if (!existsNonEmpty(noticesPath)) fail("THIRD_PARTY_NOTICES.md missing or empty");
else {
  const notices = readFileSync(noticesPath, "utf-8");
  const declared = [...pkgNames("app/package.json"), ...pkgNames("website/package.json")];
  const missing = declared.filter((name) => {
    const key = firstSegment(name);
    return !notices.includes(name) && !notices.includes(key);
  });
  if (missing.length === 0) pass(`all ${declared.length} declared dependencies attributed in THIRD_PARTY_NOTICES.md`);
  else missing.forEach((m) => fail(`dependency "${m}" not attributed in THIRD_PARTY_NOTICES.md`));

  for (const token of ["CC BY-SA 4.0", "MIT", "python-docx", "python-pptx", "LibreOffice", "highlight.js", "three"]) {
    if (notices.includes(token)) pass(`notices cover ${token}`);
    else fail(`notices do not mention ${token}`);
  }
}

process.exit(summary("check-license-audit"));
