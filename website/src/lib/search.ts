/** Global search — one lazily-built in-memory index over course content, glossary, field-guide topics, cases and cheat sheets. */

import { DOCUMENT_MANIFEST, TUTORIAL_PARTS, fetchDocument } from "./content";
import { GLOSSARY } from "./glossary";
import { TOPICS } from "./architectureTopics";
import { CASE_STUDIES } from "./cases";
import { CHEAT_SHEETS } from "./cheatsheets";
import { PATTERNS } from "./patterns";
import { ANTIPATTERNS } from "./antipatterns";
import { QUALITY_ATTRIBUTES } from "./quality";
import { KATAS, DRILLS } from "./katas";
import { ACCOUNTABILITY_LOOP, AI_FAILURES, AI_PRINCIPLES, AI_USE_CASES, AI_WINS, AUTONOMY_LADDER, OWASP_LLM_TOP10, WORKFLOW_PATTERNS } from "./aiage";
import { OPS_INCIDENTS, OPS_PRINCIPLES, SEVERITY_MATRIX, STRANGLER_STAGES } from "./ops";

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
const KIND_PATTERN = "Pattern";
const KIND_ANTI = "Antipattern";
const KIND_QUALITY = "Quality attribute";
const KIND_KATA = "Kata";
const KIND_DRILL = "Design drill";
const KIND_AI_PRINCIPLE = "AI principle";
const KIND_AI_LESSON = "AI lesson";
const KIND_AI_PATTERN = "Agent pattern";
const KIND_AI_RISK = "AI risk";
const KIND_AI_USECASE = "AI use case";
const KIND_AI_LOOP = "Loop stage";
const KIND_AI_RUNG = "Autonomy rung";
const KIND_OPS_PRINCIPLE = "Ops principle";
const KIND_OPS_INCIDENT = "Incident (sourced)";
const KIND_OPS_SEV = "Severity";
const KIND_OPS_STAGE = "Migration stage";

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
  for (const p of PATTERNS) {
    const text = `${p.name} ${p.category} ${p.summary} ${p.useWhen.join(" ")} ${p.notWhen.join(" ")}`.toLowerCase();
    docs.push({ title: `${p.name} (pattern)`, kind: KIND_PATTERN, route: `/patterns?pattern=${p.id}`, text, raw: p.summary });
  }
  for (const a of ANTIPATTERNS) {
    const text = `${a.name} ${a.aka ?? ""} ${a.category} ${a.symptom} ${a.cause} ${a.remedy}`.toLowerCase();
    docs.push({ title: `${a.name} (antipattern)`, kind: KIND_ANTI, route: `/antipatterns`, text, raw: a.symptom });
  }
  for (const q of QUALITY_ATTRIBUTES) {
    const text = `${q.name} ${q.aka ?? ""} ${q.definition} ${q.tactics.join(" ")}`.toLowerCase();
    docs.push({ title: `${q.name} (quality attribute)`, kind: KIND_QUALITY, route: `/quality`, text, raw: q.definition });
  }
  for (const k of KATAS) {
    const text = `${k.title} ${k.blurb} ${k.scenario}`.toLowerCase();
    docs.push({ title: `Kata: ${k.title}`, kind: KIND_KATA, route: `/katas`, text, raw: k.blurb });
  }
  for (const d of DRILLS) {
    const text = `${d.title} ${d.prompt}`.toLowerCase();
    docs.push({ title: `Drill: ${d.title}`, kind: KIND_DRILL, route: `/interview`, text, raw: d.prompt });
  }
  // v3.0 — the Age of AI wing
  for (const p of AI_PRINCIPLES) {
    const text = `${p.title} ${p.body} ${p.example}`.toLowerCase();
    docs.push({ title: `${p.title} (principle)`, kind: KIND_AI_PRINCIPLE, route: `/ai-age`, text, raw: `${p.body} Example: ${p.example}` });
  }
  for (const s of [...AI_FAILURES, ...AI_WINS]) {
    const text = `${s.title} ${s.tag} ${s.lesson} ${s.fix}`.toLowerCase();
    docs.push({ title: `${s.title} (${s.tag})`, kind: KIND_AI_LESSON, route: `/ai-age`, text, raw: s.lesson });
  }
  for (const w of WORKFLOW_PATTERNS) {
    const text = `${w.name} ${w.summary} ${w.useWhen.join(" ")} ${w.cost} ${w.watchFor}`.toLowerCase();
    docs.push({ title: `${w.name} (agent pattern)`, kind: KIND_AI_PATTERN, route: `/ai-age`, text, raw: w.summary });
  }
  for (const r of OWASP_LLM_TOP10) {
    const text = `${r.id} ${r.name} ${r.risk} ${r.control}`.toLowerCase();
    docs.push({ title: `${r.id} — ${r.name}`, kind: KIND_AI_RISK, route: `/ai-age`, text, raw: r.risk });
  }
  for (const u of AI_USE_CASES) {
    const text = `${u.sector} ${u.title} ${u.body} ${u.patterns.join(" ")}`.toLowerCase();
    docs.push({ title: `${u.sector}: ${u.title}`, kind: KIND_AI_USECASE, route: `/ai-age`, text, raw: u.body });
  }
  for (const s of ACCOUNTABILITY_LOOP) {
    const text = `${s.title} ${s.sub} ${s.guard} ${s.broken}`.toLowerCase();
    docs.push({ title: `Loop: ${s.title}`, kind: KIND_AI_LOOP, route: `/ai-age`, text, raw: s.guard });
  }
  for (const l of AUTONOMY_LADDER) {
    const text = `${l.level} ${l.name} ${l.authority} ${l.example} ${l.controls.join(" ")} ${l.blastRadius}`.toLowerCase();
    docs.push({ title: `${l.level} ${l.name} (autonomy rung)`, kind: KIND_AI_RUNG, route: `/ai-age`, text, raw: l.authority });
  }
  // v4.0 — the Field Ops wing
  for (const p of OPS_PRINCIPLES) {
    const text = `${p.title} ${p.body} ${p.example}`.toLowerCase();
    docs.push({ title: `${p.title} (ops principle)`, kind: KIND_OPS_PRINCIPLE, route: `/ops`, text, raw: `${p.body} Example: ${p.example}` });
  }
  for (const inc of OPS_INCIDENTS) {
    const text = `${inc.org} ${inc.date} ${inc.sector} ${inc.impact} ${inc.rootCause} ${inc.lesson} ${inc.guard} ${inc.tags.join(" ")}`.toLowerCase();
    docs.push({ title: `${inc.org} — ${inc.date} (sourced incident)`, kind: KIND_OPS_INCIDENT, route: `/ops`, text, raw: `${inc.impact} ${inc.rootCause}` });
  }
  for (const s of SEVERITY_MATRIX) {
    const text = `${s.sev} ${s.definition} ${s.response} ${s.comms} ${s.example}`.toLowerCase();
    docs.push({ title: `${s.sev} (severity)`, kind: KIND_OPS_SEV, route: `/ops`, text, raw: s.definition });
  }
  for (const st of STRANGLER_STAGES) {
    const text = `${st.title} ${st.goal} ${st.signals.join(" ")} ${st.trap}`.toLowerCase();
    docs.push({ title: `${st.title} (migration stage)`, kind: KIND_OPS_STAGE, route: `/ops`, text, raw: st.goal });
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
