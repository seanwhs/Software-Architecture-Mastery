/** Content loading + document model for the online reader (master prompt §4.8). */
import { withBase } from "./utils";

export type DocKind = "book" | "workbook" | "tutorial" | "guide" | "essay";

export interface DocMeta {
  id: string;          // e.g. "ch01" | "part-00-introduction" | "wb-m3" | "student-guide"
  kind: DocKind;
  title: string;
  path: string;        // path under /content/, e.g. "books/ch01.md"
  module?: string;     // M1..M6
  order: number;
}

export interface DocumentSegment {
  type: "html" | "rigor";
  html: string;
  rigor?: "key" | "deep" | "applied";
  title?: string;
}

export const DOCUMENT_MANIFEST: DocMeta[] = [
  { id: "ch01", kind: "book", title: "Ch 1 — Why Software Architecture Matters", path: "books/ch01.md", module: "M1", order: 1 },
  { id: "ch02", kind: "book", title: "Ch 2 — Principles That Survive Production", path: "books/ch02.md", module: "M1", order: 2 },
  { id: "ch03", kind: "book", title: "Ch 3 — Quality Attributes & Decisions", path: "books/ch03.md", module: "M1", order: 3 },
  { id: "ch04", kind: "book", title: "Ch 4 — Frontend Architecture", path: "books/ch04.md", module: "M2", order: 4 },
  { id: "ch05", kind: "book", title: "Ch 5 — Hexagonal & Domain-Driven", path: "books/ch05.md", module: "M3", order: 5 },
  { id: "ch06", kind: "book", title: "Ch 6 — System Design Essentials", path: "books/ch06.md", module: "M4", order: 6 },
  { id: "ch07", kind: "book", title: "Ch 7 — Governance", path: "books/ch07.md", module: "M5", order: 7 },
  { id: "ch08", kind: "book", title: "Ch 8 — The TaskFlow Reference App", path: "books/ch08.md", module: "M6", order: 8 },
  { id: "ch09", kind: "book", title: "Ch 9 — Architecture in the Age of AI", path: "books/ch09.md", module: "M6", order: 9 },
  { id: "ch10", kind: "book", title: "Ch 10 — Capstone: Design, Build, Defend", path: "books/ch10.md", module: "M6", order: 10 },
  { id: "ch11", kind: "book", title: "Ch 11 — Pragmatic Design Principles and Patterns", path: "books/ch11.md", module: "M1", order: 11 },
  { id: "ch12", kind: "book", title: "Ch 12 — Distributed Systems: Events, CQRS, Boundaries", path: "books/ch12.md", module: "M4", order: 12 },
  { id: "ch13", kind: "book", title: "Ch 13 — Cloud-Native Delivery and Resilience", path: "books/ch13.md", module: "M5", order: 13 },
  { id: "ch14", kind: "book", title: "Ch 14 — Operating the Architecture (Field Ops)", path: "books/ch14.md", module: "M5", order: 14 },
  { id: "appendix-a", kind: "book", title: "Appendix A — Glossary", path: "books/appendix-a.md", order: 14 },
  { id: "appendix-b", kind: "book", title: "Appendix B — Sources & Further Reading", path: "books/appendix-b.md", order: 15 },
  { id: "appendix-c", kind: "book", title: "Appendix C — TaskFlow Data Dictionary", path: "books/appendix-c.md", order: 16 },
  { id: "wb00", kind: "workbook", title: "Workbook — Orientation", path: "workbook/wb00.md", order: 20 },
  { id: "wb-m1", kind: "workbook", title: "Module 1 Labs — Principles & Coupling", path: "workbook/wb-m1.md", module: "M1", order: 21 },
  { id: "wb-m2", kind: "workbook", title: "Module 2 Labs — Composition & Boundaries", path: "workbook/wb-m2.md", module: "M2", order: 22 },
  { id: "wb-m3", kind: "workbook", title: "Module 3 Labs — Hexagonal & DDD", path: "workbook/wb-m3.md", module: "M3", order: 23 },
  { id: "wb-m4", kind: "workbook", title: "Module 4 Labs — Scaling & Caching", path: "workbook/wb-m4.md", module: "M4", order: 24 },
  { id: "wb-m5", kind: "workbook", title: "Module 5 Labs — Governance", path: "workbook/wb-m5.md", module: "M5", order: 25 },
  { id: "wb-m6", kind: "workbook", title: "Module 6 — Capstone & Rubric", path: "workbook/wb-m6.md", module: "M6", order: 26 },
  { id: "wb-m7", kind: "workbook", title: "Module 7 Labs (Extension) — Principles & Patterns", path: "workbook/wb-m7.md", module: "M1", order: 27 },
  { id: "wb-m8", kind: "workbook", title: "Module 8 Labs (Extension) — Events & CQRS", path: "workbook/wb-m8.md", module: "M4", order: 28 },
  { id: "wb-m9", kind: "workbook", title: "Module 9 Labs (Extension) — Ops & Resilience", path: "workbook/wb-m9.md", module: "M5", order: 29 },
  { id: "student-guide", kind: "guide", title: "Student Guide", path: "guides/student-guide.md", order: 30 },
  { id: "trainer-guide", kind: "guide", title: "Trainer Guide (facilitator copy)", path: "guides/trainer-guide.md", order: 31 },
  { id: "fn01-reading-a-codebase", kind: "essay", title: "Field Note 01 — Reading a Codebase Like an Architect", path: "essays/fn01-reading-a-codebase.md", order: 40 },
  { id: "fn02-latency-is-a-feature", kind: "essay", title: "Field Note 02 — Latency Is a Feature", path: "essays/fn02-latency-is-a-feature.md", order: 41 },
  { id: "fn03-postmortems-without-blame", kind: "essay", title: "Field Note 03 — Postmortems Without Blame", path: "essays/fn03-postmortems-without-blame.md", order: 42 },
  { id: "fn04-security-review-you-can-do", kind: "essay", title: "Field Note 04 — The Security Review You Can Actually Do", path: "essays/fn04-security-review-you-can-do.md", order: 43 },
  { id: "fn05-the-amplifier-tax", kind: "essay", title: "Field Note 05 — The Amplifier Tax: Architecting for AI-Assisted Teams", path: "essays/fn05-the-amplifier-tax.md", order: 44 },
  { id: "fn06-cost-is-architecture", kind: "essay", title: "Field Note 06 — Cost Is an Architecture Decision", path: "essays/fn06-cost-is-architecture.md", order: 45 },
  { id: "fn07-the-model-proposes", kind: "essay", title: "Field Note 07 — The Model Proposes, the Substrate Disposes", path: "essays/fn07-the-model-proposes.md", order: 46 },
  { id: "fn08-context-is-the-new-bottleneck", kind: "essay", title: "Field Note 08 — Context Is the New Bottleneck", path: "essays/fn08-context-is-the-new-bottleneck.md", order: 47 },
  { id: "fn09-evals-are-the-new-test-suite", kind: "essay", title: "Field Note 09 — Evals Are the New Test Suite", path: "essays/fn09-evals-are-the-new-test-suite.md", order: 48 },
  { id: "fn10-the-prompt-is-an-architecture-decision", kind: "essay", title: "Field Note 10 — The Prompt Is an Architecture Decision", path: "essays/fn10-the-prompt-is-an-architecture-decision.md", order: 49 },
  { id: "fn11-the-diagram-is-not-the-system", kind: "essay", title: "Field Note 11 — The Diagram Is Not the System", path: "essays/fn11-the-diagram-is-not-the-system.md", order: 50 },
  { id: "fn12-error-budgets-are-contracts", kind: "essay", title: "Field Note 12 — Error Budgets Are Contracts", path: "essays/fn12-error-budgets-are-contracts.md", order: 51 },
  { id: "fn13-the-cost-of-a-request", kind: "essay", title: "Field Note 13 — The Cost of a Request", path: "essays/fn13-the-cost-of-a-request.md", order: 52 },
  { id: "fn14-exit-the-building", kind: "essay", title: "Field Note 14 — Exit the Building", path: "essays/fn14-exit-the-building.md", order: 53 },
];

export const TUTORIAL_PARTS: DocMeta[] = [
  { id: "part-00-introduction", kind: "tutorial", title: "Part 00 — Introduction & Setup", path: "tutorials/part-00-introduction.md", order: 0 },
  { id: "part-01-scaffold", kind: "tutorial", title: "Part 01 — Project Scaffold", path: "tutorials/part-01-scaffold.md", order: 1 },
  { id: "part-02-domain", kind: "tutorial", title: "Part 02 — The Domain Ring", path: "tutorials/part-02-domain.md", module: "M3", order: 2 },
  { id: "part-03-application", kind: "tutorial", title: "Part 03 — Application Ring & Ports", path: "tutorials/part-03-application.md", module: "M3", order: 3 },
  { id: "part-04-adapters", kind: "tutorial", title: "Part 04 — Adapters & Mock Server", path: "tutorials/part-04-adapters.md", module: "M3", order: 4 },
  { id: "part-05-ui-and-embed", kind: "tutorial", title: "Part 05 — UI, Composition & Embed", path: "tutorials/part-05-ui-and-embed.md", module: "M6", order: 5 },
  { id: "part-06-governance-deployment", kind: "tutorial", title: "Part 06 — Governance & Deployment", path: "tutorials/part-06-governance-deployment.md", module: "M5", order: 6 },
  { id: "part-07-extension-design-principles-strategy", kind: "tutorial", title: "Part 07 (Extension) — Design Principles & Strategy", path: "tutorials/part-07-extension-design-principles-strategy.md", module: "M1", order: 7 },
  { id: "part-08-extension-event-contracts-idempotency", kind: "tutorial", title: "Part 08 (Extension) — Event Contracts & Idempotency", path: "tutorials/part-08-extension-event-contracts-idempotency.md", module: "M4", order: 8 },
  { id: "part-09-extension-cqrs-service-boundaries", kind: "tutorial", title: "Part 09 (Extension) — CQRS & Service Boundaries", path: "tutorials/part-09-extension-cqrs-service-boundaries.md", module: "M3", order: 9 },
  { id: "part-10-extension-twelve-factor-cloud-native-resilience", kind: "tutorial", title: "Part 10 (Extension) — Twelve-Factor & Resilience", path: "tutorials/part-10-extension-twelve-factor-cloud-native-resilience.md", module: "M5", order: 10 },
];

const cache = new Map<string, string>();

export async function fetchDocument(meta: DocMeta): Promise<string> {
  const hit = cache.get(meta.path);
  if (hit) return hit;
  const res = await fetch(withBase("content/" + meta.path));
  if (!res.ok) throw new Error(`Could not load ${meta.title} (HTTP ${res.status})`);
  const text = await res.text();
  cache.set(meta.path, text);
  return text;
}

/** Rewrite figure placeholders to base-resolved images before markdown parse. */
function preprocess(md: string): string {
  return md
    .replace(/\{\{(FIG|CARTOON):([^|]+)\|((?:[^}]|\}(?!\}))+)\}\}/g, (_m, _kind, src, caption) =>
      `\n\n<img src="${withBase("art/" + String(src).trim())}" alt="${String(caption).replace(/"/g, "&quot;").trim()}" />` +
      `\n\n<figcaption class="text-center text-xs text-[color:var(--color-inksub)] italic mb-4">${caption.trim()}</figcaption>\n\n`);
}

/** Stable slug for heading anchors (used by the reader's table of contents). */
export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64) || "h";
}

/** Add id attributes to rendered h2/h3 headings so a TOC can link to them. */
export function withHeadingIds(html: string): string {
  const seen = new Map<string, number>();
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "").trim();
    const base = slugify(text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    const id = n > 1 ? `${base}-${n}` : base;
    return `<h${level} id="h-${id}">${inner}</h${level}>`;
  });
}

export interface TocEntry { id: string; text: string }

/** Extract h2 entries for the reader's table of contents (ids must match withHeadingIds). */
export function tocFromMarkdown(md: string): TocEntry[] {
  const out: TocEntry[] = [];
  const seen = new Map<string, number>();
  for (const m of md.matchAll(/^##\s+(.+)$/gm)) {
    const text = (m[1] ?? "").replace(/[#*`]/g, "").trim();
    const base = slugify(text);
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.push({ id: `h-${n > 1 ? `${base}-${n}` : base}`, text });
  }
  return out;
}

/** Split ::: rigor boxes so their bodies parse independently (markdown inside HTML blocks is not parsed by marked). */export function splitSegments(md: string): Array<{ type: "text" | "box"; kind?: string; title?: string; body: string }> {
  const segments: Array<{ type: "text" | "box"; kind?: string; title?: string; body: string }> = [];
  const lines = preprocess(md).split("\n");
  let buf: string[] = [];
  let inBox: { kind: string; title: string } | null = null;
  let boxBuf: string[] = [];
  const flushText = () => { if (buf.join("").trim()) segments.push({ type: "text", body: buf.join("\n") }); buf = []; };
  const flushBox = () => {
    if (inBox) segments.push({ type: "box", kind: inBox.kind, title: inBox.title, body: boxBuf.join("\n") });
    inBox = null; boxBuf = [];
  };
  for (const line of lines) {
    const t = line.trim();
    if (!inBox && t.startsWith(":::")) {
      flushText();
      const rest = t.slice(3).trim();
      const kind = rest.split(/\s+/)[0] || "key";
      inBox = { kind, title: rest.slice(kind.length).trim() };
      continue;
    }
    if (inBox && t === ":::") { flushBox(); continue; }
    if (inBox) boxBuf.push(line);
    else buf.push(line);
  }
  flushText();
  flushBox();
  return segments;
}
