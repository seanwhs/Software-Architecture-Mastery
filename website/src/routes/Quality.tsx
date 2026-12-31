import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Gauge, Scale, Target } from "lucide-react";
import { Card, SectionTitle } from "../components/ui/card";
import { QUALITY_ATTRIBUTES, QUALITY_TENSIONS, qualityById } from "../lib/quality";
import { cn } from "../lib/utils";

export default function Quality() {
  const [activeId, setActiveId] = useState("performance");
  const [activeTension, setActiveTension] = useState<string | null>(null);
  const active = qualityById(activeId) ?? QUALITY_ATTRIBUTES[0]!;

  const tensionsFor = useMemo(() => {
    if (!activeTension) return QUALITY_TENSIONS;
    return QUALITY_TENSIONS.filter((t) => t.a === activeTension || t.b === activeTension);
  }, [activeTension]);

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="The -ilities, made real"
        title="Quality attributes explorer"
        sub="Quality attributes are the actual requirements of architecture — vague '-ilities' become real through tactics and measurable signals. Sixteen attributes, the tactics that move each, and the ten tensions every design negotiates."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUALITY_ATTRIBUTES.map((q) => (
          <button key={q.id} onClick={() => { setActiveId(q.id); setActiveTension(null); }}
            className={cn("rounded-2xl border p-4 text-left transition-colors",
              activeId === q.id ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]" : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] hover:border-[color:var(--color-teal)]")}>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[color:var(--color-ink)]">{q.name}</span>
              <Gauge size={14} className={activeId === q.id ? "text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)]"} aria-hidden="true" />
            </div>
            {q.aka && <div className="text-[11px] italic text-[color:var(--color-inksub)]">aka {q.aka}</div>}
          </button>
        ))}
      </div>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card>
          <div className="text-xs font-bold uppercase tracking-[.16em] text-[color:var(--color-teal)]">{active.aka ? `${active.name} · aka ${active.aka}` : active.name}</div>
          <p className="mt-2 text-base leading-7 text-[color:var(--color-ink)]">{active.definition}</p>
          <h3 className="mt-5 flex items-center gap-2 font-semibold"><Target size={15} className="text-[color:var(--color-teal)]" aria-hidden="true" /> Tactics that actually move it</h3>
          <ul className="mt-2 space-y-2">
            {active.tactics.map((t) => <li key={t} className="flex gap-2 text-sm leading-6"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-teal)]" aria-hidden="true" />{t}</li>)}
          </ul>
          <div className="mt-5 rounded-xl bg-[color:var(--color-surface2)] p-3">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">The signal it is real</div>
            <p className="mt-1 text-sm leading-6">{active.signal}</p>
          </div>
        </Card>
        <Card className="border-l-4 border-l-[color:var(--color-orange)]">
          <h3 className="flex items-center gap-2 font-semibold"><Scale size={16} className="text-[color:var(--color-orange-deep)]" aria-hidden="true" /> The tension web</h3>
          <p className="mt-1 text-xs leading-5 text-[color:var(--color-inksub)]">
            Attributes are not free or evil — they trade against each other. Strong designs name the trades; weak designs discover them in production.
          </p>
          <div className="mt-3 space-y-2">
            {tensionsFor.map((t) => (
              <button key={`${t.a}-${t.b}`} type="button"
                onClick={() => setActiveTension(activeTension === t.a ? null : t.a)}
                className={cn("block w-full rounded-xl border px-3 py-2.5 text-left text-sm transition-colors",
                  activeTension ? "border-[color:var(--color-orange)] bg-[color:var(--color-orange-soft)]" : "border-[color:var(--color-line)] bg-white hover:border-[color:var(--color-orange)]")}>
                <span className="font-semibold text-[color:var(--color-ink)]">{qualityById(t.a)?.name ?? t.a} <span className="text-[color:var(--color-inksub)]">↔</span> {qualityById(t.b)?.name ?? t.b}</span>
                <span className="mt-0.5 block text-xs leading-5 text-[color:var(--color-inksub)]">{t.note}</span>
              </button>
            ))}
            {activeTension && (
              <p className="text-xs text-[color:var(--color-inksub)]">Showing trades involving <strong>{qualityById(activeTension)?.name}</strong> — click again to show all ten.</p>
            )}
          </div>
        </Card>
      </section>

      <Card>
        <h3 className="font-semibold">Turn an -ility into a requirement: the quality-scenario format</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[["Condition", "Under peak load (Black Friday morning)"], ["Stimulus", "a customer checks out"], ["Response + measure", "p99 ≤ 800 ms measured at the API edge"]].map(([k, v]) => (
            <div key={k} className="rounded-xl bg-[color:var(--color-surface2)] p-4">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-teal)]">{k}</div>
              <p className="mt-1 text-sm leading-6">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
          Write scenarios like this in the design doc, then add a fitness function for the measure (load-test gate, bundle budget, SLO alert). Pair with <Link className="font-semibold underline" to="/decisions">decision guides</Link> and <Link className="font-semibold underline" to="/adr">the ADR workshop</Link> to record the trade you chose <ArrowRight size={12} className="inline" aria-hidden="true" />
        </p>
      </Card>
    </div>
  );
}
