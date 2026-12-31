import { useMemo, useState } from "react";
import { ChevronDown, Search, ShieldAlert, TriangleAlert, Wrench } from "lucide-react";
import { Card, SectionTitle, Badge } from "../components/ui/card";
import { ANTI_CATEGORIES, ANTIPATTERNS, type Antipattern } from "../lib/antipatterns";
import { cn } from "../lib/utils";

function AntiCard({ a, open, onToggle }: { a: Antipattern; open: boolean; onToggle: () => void }) {
  return (
    <Card className={cn("transition-shadow", open && "shadow-md")}>
      <button type="button" onClick={onToggle} aria-expanded={open}
        className="flex w-full items-start justify-between gap-3 text-left">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="muted">{a.category}</Badge>
            {a.aka && <span className="text-[11px] italic text-[color:var(--color-inksub)]">aka {a.aka}</span>}
          </div>
          <h3 className="mt-1.5 font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-ink)]">{a.name}</h3>
          <p className="mt-1 text-sm leading-6 text-[color:var(--color-inksub)]">{a.symptom}</p>
        </div>
        <ChevronDown size={18} className={cn("mt-1 shrink-0 text-[color:var(--color-inksub)] transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>
      {open && (
        <div className="mt-4 space-y-3 border-t border-[color:var(--color-line)] pt-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Why it happens</div>
            <p className="mt-1 text-sm leading-6">{a.cause}</p>
          </div>
          <div className="rounded-xl bg-[color:var(--color-teal-soft)] p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-teal-deep)]"><Wrench size={12} aria-hidden="true" /> Remedy</div>
            <p className="mt-1 text-sm leading-6 text-[color:var(--color-ink)]">{a.remedy}</p>
          </div>
          <div className="rounded-xl bg-[color:var(--color-orange-soft)] p-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-orange-deep)]"><TriangleAlert size={12} aria-hidden="true" /> The honest escape hatch</div>
            <p className="mt-1 text-sm leading-6 text-[color:var(--color-ink)]">{a.escape}</p>
          </div>
        </div>
      )}
    </Card>
  );
}

export default function AntiPatterns() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = search.toLowerCase();
    return ANTIPATTERNS.filter((a) => (filter === "All" || a.category === filter) &&
      `${a.name} ${a.aka ?? ""} ${a.symptom} ${a.cause}`.toLowerCase().includes(q));
  }, [filter, search]);

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Named failure modes"
        title="The antipatterns catalog"
        sub="24 ways architectures rot — each with the symptom you will actually observe, the cause underneath, the remedy that works, and the rare qualified case where a controlled version is fine."
      />
      <Card className="border-l-4 border-l-[color:var(--color-orange)]">
        <div className="flex items-start gap-3">
          <ShieldAlert size={20} className="mt-0.5 shrink-0 text-[color:var(--color-orange-deep)]" aria-hidden="true" />
          <p className="text-sm leading-6 text-[color:var(--color-inksub)]">
            Antipatterns are not accusations — they are shared names for pressures every team feels. Naming one in a design review lets the room discuss the force (deadline, growth, comfort) instead of defending the person. If one of these is on your whiteboard right now, the remedy column is the exit ramp.
          </p>
        </div>
      </Card>
      <div className="flex flex-wrap items-center gap-2">
        {["All", ...ANTI_CATEGORIES].map((c) => (
          <button key={c} onClick={() => setFilter(c)}
            className={cn("rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === c ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal)] text-white" : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]")}>
            {c}{c !== "All" && <span className="ml-1 opacity-70">({ANTIPATTERNS.filter((a) => a.category === c).length})</span>}
          </button>
        ))}
        <div className="relative ml-auto">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={15} aria-hidden="true" />
          <input id="antipattern-search" aria-label="Search antipatterns" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search symptoms…" className="w-56 rounded-xl border border-[color:var(--color-line)] bg-white py-2 pl-9 pr-3 text-sm" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {visible.map((a) => (
          <AntiCard key={a.id} a={a} open={openId === a.id} onToggle={() => setOpenId((v) => (v === a.id ? null : a.id))} />
        ))}
      </div>
      <p className="text-xs text-[color:var(--color-inksub)]">{visible.length} of {ANTIPATTERNS.length} antipatterns · Cross-reference the <strong>Pattern atlas</strong> for the structures that prevent each one.</p>
    </div>
  );
}
