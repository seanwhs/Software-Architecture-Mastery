// Artifact audit (master prompt §4.9): every promised deliverable exists and
// is non-empty. With --built (CI, after build), also verifies the built
// website bundle, embedded app bundle and download artefacts.
import { join } from "node:path";
import { existsNonEmpty, pass, fail, summary, REPO } from "./lib/helpers.mjs";

const REQUIRED = [
  "README.md", "LICENSE", "THIRD_PARTY_NOTICES.md",
  ".github/workflows/deploy-pages.yml",
  "books/main-book.docx", "books/main-book.pdf",
  "books/companion-workbook.docx", "books/companion-workbook.pdf",
  "training/slide-deck.pptx", "training/slide-deck.pdf",
  "training/trainer-guide.docx", "training/trainer-guide.pdf",
  "training/student-guide.docx", "training/student-guide.pdf",
  "tutorials/part-00-introduction.md", "tutorials/part-01-scaffold.md", "tutorials/part-02-domain.md",
  "tutorials/part-03-application.md", "tutorials/part-04-adapters.md", "tutorials/part-05-ui-and-embed.md",
  "tutorials/part-06-governance-deployment.md",
  "tutorials/part-07-extension-design-principles-strategy.md", "tutorials/part-08-extension-event-contracts-idempotency.md",
  "tutorials/part-09-extension-cqrs-service-boundaries.md", "tutorials/part-10-extension-twelve-factor-cloud-native-resilience.md",
  "books/book-update-supplement.docx", "books/book-update-supplement.pdf",
  "books/workbook-update-supplement.docx", "books/workbook-update-supplement.pdf",
  "training/student-guide-update.docx", "training/student-guide-update.pdf",
  "training/trainer-guide-update.docx", "training/trainer-guide-update.pdf",
  "training/tutorial-track-update.docx", "training/tutorial-track-update.pdf",
  "app/package.json", "app/package-lock.json", "app/src/domain/task.ts", "app/src/application/ports.ts",
  "app/src/composition.ts", "app/tests/repository.contract.test.ts", "app/eslint.config.js",
  "website/package.json", "website/package-lock.json", "website/vite.config.ts",
  "website/src/App.tsx", "website/src/lib/tracker.ts", "website/src/game/engine.ts",
  "website/src/routes/Lab.tsx", "website/src/routes/Game.tsx", "website/src/routes/Library.tsx",
  "content/book/ch01.md", "content/book/ch10.md", "content/book/ch11.md", "content/book/ch12.md", "content/book/ch13.md",
  "content/workbook/wb-m7.md", "content/workbook/wb-m8.md", "content/workbook/wb-m9.md", "content/spine.json", "content/problem-bank.json",
  "assets/diagrams/hexagon.png", "assets/cartoons/m1-principles.png",
  "checks/run-all-checks.mjs",
];

let checked = 0;
for (const rel of REQUIRED) {
  if (existsNonEmpty(join(REPO, rel))) { pass(rel); checked += 1; }
  else fail(`missing or empty: ${rel}`);
}

if (process.argv.includes("--built")) {
  const BUILT = [
    "website/dist/index.html", "website/dist/404.html",
    "website/dist/app/index.html",
    "website/dist/downloads/main-book.pdf", "website/dist/downloads/companion-workbook.pdf",
    "website/dist/downloads/slide-deck.pdf", "website/dist/downloads/trainer-guide.pdf",
    "website/dist/downloads/student-guide.pdf",
    "website/dist/content/books/ch05.md",
    "website/dist/lab/index.html", "website/dist/books/ch13/index.html",
    "website/dist/tutorials/part-07-extension-design-principles-strategy/index.html", "website/dist/content/books/ch13.md",
    "website/dist/content/workbook/wb-m9.md", "website/dist/content/guides/student-guide.md",
    "website/dist/content/tutorials/part-06-governance-deployment.md", "website/dist/content/tutorials/part-10-extension-twelve-factor-cloud-native-resilience.md",
    "website/dist/downloads/book-update-supplement.pdf", "website/dist/downloads/tutorial-track-update.pdf",
  ];
  for (const rel of BUILT) {
    if (existsNonEmpty(join(REPO, rel))) { pass(`built: ${rel}`); checked += 1; }
    else fail(`built artefact missing: ${rel}`);
  }
}

console.log(`  (${checked} artefacts verified)`);
process.exit(summary("check-artifact-audit"));
