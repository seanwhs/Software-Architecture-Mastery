/** Global search — one lazily-built in-memory index over course content, glossary, field-guide topics, cases and cheat sheets. */

import { DOCUMENT_MANIFEST, TUTORIAL_PARTS, fetchDocument } from "./content";
import { GLOSSARY } from "./glossary";
import { TOPICS } from "./architectureTopics";
import { CASE_STUDIES } from "./cases";
import { CHEAT_SHEETS } from "./cheatsheets";

export interface SearchHit {
  title: string;
  kind: string;         // "Book" | "Tutorial" | "Glossary" | …
  route: string;        // router target
  snippet: string;      // best-effort context around the match
  score: number;
}

interface IndexedDoc {
  title: string;
  kind: string;
  route: string;
  text: string;         // lowercase haystack
  raw: string;          // original text for snippet extraction
}

const KIND_BOOK = "Book";
const KIND_TUTORIAL = "Tutorial";
const KIND_GUIDE = "Guide";
const KIND_WORKBOOK = "Workbook";
const KIND_GLOSSARY = "Glossary";
const KIND_TOPIC = "Field guide";
const KIND_CASE = "Case study";
const KIND_SHEET = "Cheat sheet";

let indexPromise: Promise<IndexedDoc[]> | null = null;

/** Build the full index (documents are fetched once, then cached by fetchDocument). */
async function buildIndex(): Promise<IndexedDoc[]> {
  const docs: IndexedDoc[] = [];

  const docTargets: Array<{ meta: (typeof DOCUMENT_MANIFEST)[number]; kind: string }> = [
    ...DOCUMENT_MANIFEST.map((meta) => ({
      meta,
      kind: meta.kind === "book" ? KIND_BOOK : meta.kind === "workbook" ? KIND_WORKBOOK : KIND_GUIDE,
    })),
    ...TUTORIAL_PARTS.map((meta) => ({ meta, kind: KIND_TUTORIAL })),
  ];

  await Promise.all(docTargets.map(async ({ meta, kind }) => {
    try {
      const raw = await fetchDocument(meta);
      docs.push({ title: meta.title, kind, route: meta.kind === "tutorial" ? `/tutorials/${meta.id}` : `/books/${meta.id}`, text: raw.toLowerCase(), raw });
    } catch { /* a missing doc must not break the index */ }
  }));

  for (const t of GLOSSARY) {
    const text = `${t.term} ${t.def}`.toLowerCase();
    docs.push({ title: t.term, kind: KIND_GLOSSARY, route: `/glossary?term=${encodeURIComponent(t.term)}`, text, raw: t.def });
  }
  for (const t of TOPICS) {
    const text = `${t.title} ${t.group} ${t.summary} ${t.why} ${t.rules.join(" ")}`.toLowerCase();
    docs.push({ title: t.title, kind: KIND_TOPIC, route: `/architecture?topic=${t.id}`, text, raw: `${t.summary} ${t.why}` });
  }
  for (const c of CASE_STUDIES) {
    const text = `${c.company} ${c.title} ${c.sector} ${c.narrative.join(" ")} ${c.lesson}`.toLowerCase();
    docs.push({ title: `${c.company} — ${c.title}`, kind: KIND_CASE, route: `/cases?case=${c.id}`, text, raw: c.narrative.join(" ") });
  }
  for (const s of CHEAT_SHEETS) {
    const lines = s.blocks.flatMap((b) => b.kind === "list" ? [b.heading, ...b.items] : [b.heading, ...b.head, ...b.rows.flat()]);
    const text = `${s.title} ${s.kicker} ${lines.join(" ")}`.toLowerCase();
    docs.push({ title: s.title, kind: KIND_SHEET, route: `/cheatsheets?sheet=${s.id}`, text, raw: lines.join(" · ") });
  }
  return docs;
}

export function getSearchIndex(): Promise<IndexedDoc[]> {
  indexPromise ??= buildIndex();
  return indexPromise;
}

function snippetFor(raw: string, query: string): string {
  const hay = raw.toLowerCase();
  const at = hay.indexOf(query);
  if (at < 0) return raw.slice(0, 160) + (raw.length > 160 ? "…" : "");
  const start = Math.max(0, at - 60);
  return (start > 0 ? "…" : "") + raw.slice(start, Math.min(raw.length, at + query.length + 100)).trim() + "…";
}

export async function searchSite(query: string, limit = 12): Promise<SearchHit[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const docs = await getSearchIndex();
  const terms = q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];
  for (const d of docs) {
    let score = 0;
    for (const term of terms) {
      const titleHit = d.title.toLowerCase().includes(term);
      const count = d.text.split(term).length - 1;
      if (count === 0 && !titleHit) { score = -1; break; }
      score += (titleHit ? 12 : 0) + Math.min(count, 6) * 2;
    }
    if (score > 0) {
      hits.push({ title: d.title, kind: d.kind, route: d.route, snippet: snippetFor(d.raw, terms[0] ?? ""), score });
    }
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
