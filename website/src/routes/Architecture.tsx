import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowRight, BookOpen, Check, ChevronRight, Code2, Layers3, Play, RotateCcw, Search, Workflow } from "lucide-react";
import { Card } from "../components/ui/card";
import { TOPICS, LANGS, TOPIC_FLOWS, TOPIC_GROUPS, type Topic, type Lang } from "../lib/architectureTopics";

/** Animated step-through diagram (keyboard-accessible buttons; reduced-motion honored by CSS). */
function MotionDiagram({ kind }: { kind?: string }) {
  const [step, setStep] = useState(0);
  const key = kind ?? "";
  const labels: string[] = TOPIC_FLOWS[key] ?? ["Client", "Domain policy", "Port / interface", "Adapter"];
  return <div className="rounded-2xl border border-[color:var(--color-line)] bg-[#172b35] p-4 text-white" aria-label={`${key} animated architecture diagram`}>
    <div className="mb-3 flex items-center justify-between text-xs text-slate-300"><span className="font-semibold tracking-wider">LIVE SYSTEM FLOW</span><span>STEP {step + 1} / {labels.length}</span></div>
    <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-1 sm:gap-2">
      {labels.map((label, i) => <div key={label} className="contents"><div className={`min-w-0 rounded-xl border p-2 text-center text-[10px] transition-all duration-500 sm:p-3 sm:text-xs ${step === i ? "border-teal-300 bg-teal-400/25 shadow-[0_0_24px_#2dd4bf55] scale-105" : "border-slate-500 bg-slate-700/70"}`}><div className="mb-1 text-base">{["◉", "▦", "◇", "▣"][i % 4]}</div><span>{label}</span></div>{i < 3 && <div className={`h-0.5 w-full ${step > i ? "bg-teal-300" : "bg-slate-600"}`}><div className="h-full bg-teal-200 motion-pulse" /></div>}</div>)}
    </div>
    <div className="mt-4 flex items-center justify-between"><p className="text-xs text-slate-300">{labels[step]} is active in this stage.</p><div className="flex gap-2"><button className="rounded-lg border border-slate-500 p-2" onClick={() => setStep(0)} aria-label="Reset animation"><RotateCcw size={14} /></button><button className="flex items-center gap-1 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950" onClick={() => setStep((step + 1) % labels.length)}><Play size={13} /> Next step</button></div></div>
  </div>;
}

const DIAGRAM_TOPICS = ["event-driven", "cqrs", "microservices", "cloud-native", "sagas", "outbox", "deployment-strategies", "data-consistency", "rag-architecture", "llm-gateway", "cell-based"] as const;
const DIAGRAM_BLURB: Record<string, [string, string]> = {
  "event-driven": ["Event-driven messaging", "A producer publishes a business fact; independent consumers react."],
  cqrs: ["CQRS read/write flow", "Commands update authoritative state; projections serve queries."],
  microservices: ["Microservice collaboration", "Services own capabilities and communicate across explicit contracts."],
  "cloud-native": ["Cloud-native delivery loop", "Build once, deploy progressively, observe and recover."],
  sagas: ["Saga orchestration", "Local transactions step forward; compensation unwinds failures."],
  outbox: ["Transactional outbox", "The event becomes part of the same committed transaction, then a relay publishes."],
  "deployment-strategies": ["Progressive delivery", "Canary slices verify SLOs before traffic shifts fully."],
  "data-consistency": ["Replication & quorums", "Writes commit through replicas; reads choose their freshness."],
  "rag-architecture": ["Retrieval-augmented generation", "A question retrieves evidence, re-ranks it, and grounds the answer with citations."],
  "llm-gateway": ["AI gateway routing", "Feature requests pass policy, cache and metering before reaching a model provider."],
  "cell-based": ["Cell-based routing", "The edge routes each tenant to a cell; failure is contained to one cell."],
};

export default function Architecture() {
  const [params, setParams] = useSearchParams();
  const [lang, setLang] = useState<Lang>("Python");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const active = params.get("topic") ?? "kiss";
  const topic: Topic = TOPICS.find((t) => t.id === active) ?? TOPICS[0]!;

  const visible = useMemo(() => {
    const q = search.toLowerCase();
    return TOPICS.filter((t) => (filter === "All" || t.group === filter) && (`${t.title} ${t.summary} ${t.group}`.toLowerCase().includes(q)));
  }, [filter, search]);

  useEffect(() => {
    // reflect the selected topic into the URL for shareable deep links
    if (params.get("topic") !== topic.id) setParams((p) => { const q = new URLSearchParams(p); q.set("topic", topic.id); return q; }, { replace: true });
  }, [topic.id]);

  const select = (id: string) => {
    setLang("Python");
    setParams((p) => { const q = new URLSearchParams(p); q.set("topic", id); return q; }, { replace: true });
  };

  return <div className="space-y-8">
    <section className="overflow-hidden rounded-3xl bg-[#173a42] p-6 text-white sm:p-10">
      <div className="grid gap-8 md:grid-cols-[1.2fr_.8fr] md:items-center"><div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-200/30 bg-teal-200/10 px-3 py-1 text-xs text-teal-100"><Layers3 size={14} /> THE ARCHITECTURE FIELD GUIDE</div><h1 className="max-w-2xl font-[family-name:var(--font-heading)] text-3xl font-bold leading-tight sm:text-5xl">Design systems that <span className="text-teal-300">survive change.</span></h1><p className="mt-4 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">An interactive guide to {TOPICS.length} topics across principles, patterns, distributed systems and cloud-native delivery — with runnable-minded examples in four languages and animated system flows.</p><div className="mt-6 flex flex-wrap gap-3"><a href="#principles" className="rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-bold text-slate-950">Explore the topics <ArrowRight className="ml-1 inline" size={15} /></a><a href="#architecture-map" className="rounded-xl border border-white/25 px-4 py-2.5 text-sm">See architecture flows</a></div></div><div className="grid grid-cols-2 gap-3">{[["60", "Architecture topics"], ["4", "Programming languages"], ["11", "Animated flows"], ["∞", "Trade-off discussions"]].map(([n, l]) => <div key={l} className="rounded-2xl border border-white/15 bg-white/5 p-4"><div className="font-[family-name:var(--font-num)] text-3xl font-bold text-teal-300">{n}</div><div className="mt-1 text-xs text-slate-300">{l}</div></div>)}</div></div>
    </section>
    <section id="principles" className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-3"><div className="flex items-center gap-2"><BookOpen size={18} /><h2 className="font-semibold">Architecture topics</h2></div><div className="relative"><Search className="absolute left-3 top-2.5 text-slate-400" size={15} aria-hidden="true" /><input id="topic-search" aria-label="Search architecture topics" value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a principle…" className="w-full rounded-xl border border-[color:var(--color-line)] bg-white py-2 pl-9 pr-3 text-sm" /></div><select id="topic-group" aria-label="Filter topic group" value={filter} onChange={e => setFilter(e.target.value)} className="w-full rounded-xl border border-[color:var(--color-line)] bg-white p-2 text-sm">{TOPIC_GROUPS.map(g => <option key={g}>{g}</option>)}</select><nav className="max-h-[560px] space-y-1 overflow-auto rounded-2xl border border-[color:var(--color-line)] bg-white p-2">{visible.map(t => <button key={t.id} onClick={() => select(t.id)} className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm ${topic.id === t.id ? "bg-[color:var(--color-teal-soft)] font-semibold text-[color:var(--color-teal-deep)]" : "hover:bg-stone-50"}`}><span>{t.title}</span><ChevronRight size={15} /></button>)}</nav><p className="text-xs text-[color:var(--color-inksub)]">{visible.length} of {TOPICS.length} topics · Select one to explore its guidance and code.</p></aside>
      <article className="min-w-0 space-y-5"><div><div className="text-xs font-bold uppercase tracking-[.16em] text-[color:var(--color-teal)]">{topic.group}</div><h2 className="mt-1 font-[family-name:var(--font-heading)] text-3xl font-bold">{topic.title}</h2><p className="mt-3 text-base leading-7 text-[color:var(--color-inksub)]">{topic.summary}</p></div><Card className="p-5"><h3 className="mb-2 font-semibold">Why it matters</h3><p className="text-sm leading-7">{topic.why}</p><h3 className="mb-2 mt-5 font-semibold">Practical rules of thumb</h3><ul className="space-y-2">{topic.rules.map(r => <li key={r} className="flex gap-2 text-sm leading-6"><Check className="mt-1 shrink-0 text-[color:var(--color-teal)]" size={15} />{r}</li>)}</ul><div className="mt-5 rounded-xl bg-[color:var(--color-orange-soft)] p-4"><div className="mb-1 text-xs font-bold uppercase tracking-wider text-[color:var(--color-orange-deep)]">Trade-off to remember</div><p className="text-sm leading-6">{topic.tradeoff}</p></div></Card>
        <Card className="overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--color-line)] p-4"><div className="flex items-center gap-2 font-semibold"><Code2 size={17} /> Code examples</div><div className="flex flex-wrap gap-1">{LANGS.map(l => <button key={l} onClick={() => setLang(l)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${lang === l ? "bg-[color:var(--color-teal)] text-white" : "bg-[color:var(--color-surface2)]"}`}>{l}</button>)}</div></div><div className="bg-[#242b32] p-4"><div className="mb-3 flex items-center justify-between text-xs text-slate-400"><span>{lang}</span><span>{topic.title}</span></div><pre className="overflow-x-auto text-[13px] leading-6 text-[#e7f1ed]"><code>{topic.example[lang]}</code></pre></div><div className="bg-[color:var(--color-surface2)] px-4 py-3 text-xs text-[color:var(--color-inksub)]">Illustrative snippets: add production concerns such as validation, error handling, tests and dependency configuration before shipping.</div></Card>
      </article>
    </section>
    <section id="architecture-map" className="space-y-4"><div><div className="text-xs font-bold uppercase tracking-widest text-[color:var(--color-teal)]">See the system move</div><h2 className="mt-1 font-[family-name:var(--font-heading)] text-2xl font-bold">Animated architecture walkthroughs</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-[color:var(--color-inksub)]">Step through the message path, state transitions and delivery pipeline. Each diagram is keyboard-accessible through its buttons and respects reduced-motion preferences.</p></div><div className="grid gap-4 md:grid-cols-2">{DIAGRAM_TOPICS.map((id) => { const blurb = DIAGRAM_BLURB[id] ?? ["Architecture flow", "Step through the stages."]; return <div key={id} className="space-y-2"><h3 className="font-semibold">{blurb[0]}</h3><p className="text-xs leading-5 text-[color:var(--color-inksub)]">{blurb[1]}</p><MotionDiagram kind={id} /></div>; })}</div></section>
    <section className="rounded-2xl border border-[color:var(--color-line)] bg-white p-5 sm:p-7"><div className="flex items-center gap-2"><Workflow size={19} className="text-[color:var(--color-teal)]" /><h2 className="text-xl font-bold">A practical architecture decision sequence</h2></div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["01", "Understand", "Clarify business outcomes, constraints and quality attributes."], ["02", "Simplify", "Start with KISS and YAGNI; model the domain and boundaries."], ["03", "Structure", "Choose patterns and deployment topology based on real forces."], ["04", "Operate", "Automate delivery, instrument behavior and learn from production."]].map(([n, t, d]) => <div key={n} className="rounded-xl bg-[color:var(--color-surface2)] p-4"><div className="font-[family-name:var(--font-num)] text-sm font-bold text-[color:var(--color-teal)]">{n}</div><h3 className="mt-2 font-semibold">{t}</h3><p className="mt-1 text-xs leading-5 text-[color:var(--color-inksub)]">{d}</p></div>)}</div></section>
  </div>;
}
