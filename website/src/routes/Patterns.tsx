import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronRight, ExternalLink, Search, Shapes, X } from "lucide-react";
import { Card, SectionTitle } from "../components/ui/card";
import { PATTERN_CATEGORIES, PATTERNS, type Pattern } from "../lib/patterns";
import { TOPICS } from "../lib/architectureTopics";
import { cn } from "../lib/utils";

/** Related links split into in-atlas patterns and field-guide topics. */
function RelatedLinks({ pattern }: { pattern: Pattern }) {
  const links = pattern.related;
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {links.map((l) => {
        const target = PATTERNS.find((p) => p.id === l.id);
        const topic = TOPICS.find((t) => t.id === l.id);
        if (target) {
          return (
            <Link key={l.id} to={`/patterns?pattern=${target.id}`}
              className="group flex items-start justify-between gap-2 rounded-xl border border-[color:var(--color-line)] bg-white px-3 py-2 text-xs transition-colors hover:border-[color:var(--color-teal)]">
              <span>
                <span className="block font-semibold text-[color:var(--color-teal-deep)]">{target.name}</span>
                <span className="text-[color:var(--color-inksub)]">{l.why}</span>
              </span>
              <ChevronRight size={14} className="mt-1 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />
            </Link>
          );
        }
        if (topic) {
          return (
            <Link key={l.id} to={`/architecture?topic=${topic.id}`}
              className="group flex items-start justify-between gap-2 rounded-xl border border-dashed border-[color:var(--color-line)] bg-[color:var(--color-surface2)] px-3 py-2 text-xs transition-colors hover:border-[color:var(--color-teal)]">
              <span>
                <span className="block font-semibold text-[color:var(--color-teal-deep)]">{topic.title} <span className="font-normal text-[color:var(--color-inksub)]">(field guide)</span></span>
                <span className="text-[color:var(--color-inksub)]">{l.why}</span>
              </span>
              <ExternalLink size={14} className="mt-1 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />
            </Link>
          );
        }
        return null;
      })}
    </div>
  );
}

export default function Patterns() {
  const [activeId, setActiveId] = useState<string>(() => new URLSearchParams(window.location.search).get("pattern") ?? "strategy");
  const [filter, setFilter] = useState<string>("All");
  const [search, setSearch] = useState("");
  const pattern: Pattern = PATTERNS.find((p) => p.id === activeId) ?? PATTERNS[0]!;

  const visible = useMemo(() => {
    const q = search.toLowerCase();
    return PATTERNS.filter((p) => (filter === "All" || p.category === filter) &&
      `${p.name} ${p.category} ${p.summary}`.toLowerCase().includes(q));
  }, [filter, search]);

  const select = (id: string) => {
    setActiveId(id);
    window.history.replaceState(null, "", `?pattern=${id}`);
  };

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Pattern atlas"
        title="50 patterns, mapped"
        sub="A navigable map of the named patterns: when to reach for each, when not to, and the neighborhood it lives in — GoF classics, domain & data, messaging, resilience, and the architecture styles that compose them."
      />
      <div className="flex flex-wrap gap-2">
        {["All", ...PATTERN_CATEGORIES].map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === c ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal)] text-white" : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]")}>
            {c}{c !== "All" && <span className="ml-1 opacity-70">({PATTERNS.filter((p) => p.category === c).length})</span>}
          </button>
        ))}
      </div>
      <section className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={15} aria-hidden="true" />
            <input id="pattern-search" aria-label="Search patterns" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Find a pattern…" className="w-full rounded-xl border border-[color:var(--color-line)] bg-white py-2 pl-9 pr-3 text-sm" />
          </div>
          <nav className="max-h-[560px] space-y-1 overflow-auto rounded-2xl border border-[color:var(--color-line)] bg-white p-2" aria-label="Pattern list">
            {visible.map((p) => (
              <button key={p.id} onClick={() => select(p.id)}
                className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm",
                  pattern.id === p.id ? "bg-[color:var(--color-teal-soft)] font-semibold text-[color:var(--color-teal-deep)]" : "hover:bg-stone-50")}>
                <span className="min-w-0"><span className="block truncate">{p.name}</span><span className="block text-[10px] text-[color:var(--color-inksub)]">{p.category}</span></span>
                <ChevronRight size={14} className="shrink-0 opacity-50" aria-hidden="true" />
              </button>
            ))}
          </nav>
          <p className="text-xs text-[color:var(--color-inksub)]">{visible.length} of {PATTERNS.length} patterns · 24 named antipatterns live next door.</p>
        </aside>
        <article className="min-w-0 space-y-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-[.16em] text-[color:var(--color-teal)]">{pattern.category}</div>
            <h2 className="mt-1 font-[family-name:var(--font-heading)] text-3xl font-bold">{pattern.name}</h2>
            <p className="mt-3 text-base leading-7 text-[color:var(--color-inksub)]">{pattern.summary}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="border-l-4 border-l-[color:var(--color-teal)]">
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><Check size={16} className="text-[color:var(--color-teal)]" aria-hidden="true" /> Reach for it when</h3>
              <ul className="space-y-2">{pattern.useWhen.map((r) => <li key={r} className="text-sm leading-6 text-[color:var(--color-ink)]">{r}</li>)}</ul>
            </Card>
            <Card className="border-l-4 border-l-[color:var(--color-orange)]">
              <h3 className="mb-2 flex items-center gap-2 font-semibold"><X size={16} className="text-[color:var(--color-orange-deep)]" aria-hidden="true" /> Keep it in the drawer when</h3>
              <ul className="space-y-2">{pattern.notWhen.map((r) => <li key={r} className="text-sm leading-6 text-[color:var(--color-ink)]">{r}</li>)}</ul>
            </Card>
          </div>
          <Card>
            <h3 className="mb-3 font-semibold">Neighborhood — patterns and topics that travel with it</h3>
            <RelatedLinks pattern={pattern} />
          </Card>
          <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-[color:var(--color-teal-soft)] p-4 text-sm">
            <Shapes size={16} className="text-[color:var(--color-teal-deep)]" aria-hidden="true" />
            <span className="text-[color:var(--color-teal-deep)]">Pair every pattern with its forces: see <Link className="font-semibold underline" to="/antipatterns">the antipatterns catalog</Link> for the failure modes, and <Link className="font-semibold underline" to="/quality">quality attributes</Link> for what it buys and costs. <ArrowRight size={12} className="inline" aria-hidden="true" /></span>
          </div>
        </article>
      </section>
    </div>
  );
}
