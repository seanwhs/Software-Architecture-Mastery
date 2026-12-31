import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Printer, Rows3 } from "lucide-react";
import { Card, SectionTitle } from "../components/ui/card";
import { CHEAT_SHEETS, type CheatSheet } from "../lib/cheatsheets";
import { cn } from "../lib/utils";

function Sheet({ s, open, onToggle }: { s: CheatSheet; open: boolean; onToggle: () => void }) {
  return (
    <Card className={cn("scroll-mt-24 print-worksheet", open && "print:shadow-none")}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 text-left"
      >
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-teal)]">{s.kicker}</div>
          <h2 className="mt-0.5 font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)]">{s.title}</h2>
        </div>
        <span aria-hidden="true" className={cn("shrink-0 text-[color:var(--color-inksub)] transition-transform", open && "rotate-180")}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="m6 9 6 6 6-6" /></svg>
        </span>
      </button>
      {open && (
        <div className="mt-5 space-y-6">
          {s.blocks.map((b, i) => (
            <div key={i} className="sheet-block">
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">{b.heading}</h3>
              {b.kind === "list" ? (
                <ul className="space-y-1.5">
                  {b.items.map((item, j) => (
                    <li key={j} className="flex gap-2 text-sm leading-6">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-teal)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[color:var(--color-line)]">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr>{b.head.map((h) => <th key={h} className="bg-[color:var(--color-teal)] px-3 py-2 text-left text-xs font-bold text-white">{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {b.rows.map((row, ri) => (
                        <tr key={ri} className={ri % 2 === 1 ? "bg-[color:var(--color-surface2)]" : ""}>
                          {row.map((cell, ci) => <td key={ci} className="border-t border-[color:var(--color-line)] px-3 py-2 align-top leading-5">{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function CheatSheets() {
  const [params, setParams] = useSearchParams();
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());

  // deep-link ?sheet=<id> opens that sheet
  useEffect(() => {
    const id = params.get("sheet");
    if (id && CHEAT_SHEETS.some((s) => s.id === id)) {
      setOpenIds((prev) => new Set(prev).add(id));
      const el = document.getElementById(`sheet-${id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [params]);

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setParams((p) => {
      const q = new URLSearchParams(p);
      q.delete("sheet");
      return q;
    }, { replace: true });
  }

  return (
    <div className="space-y-8">
      <div className="no-print">
        <SectionTitle
          kicker="Cheat sheets"
          title="The course on one page at a time"
          sub="Dense, printable quick references distilled from the book and field guide. Expand what you need, then print — the layout is optimized for paper."
        />
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOpenIds(new Set(CHEAT_SHEETS.map((s) => s.id)))}
            className="rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]"
          >
            Expand all
          </button>
          <button
            type="button"
            onClick={() => setOpenIds(new Set())}
            className="rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]"
          >
            Collapse all
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[color:var(--color-teal)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[color:var(--color-teal-deep)]"
          >
            <Printer size={13} aria-hidden="true" /> Print
          </button>
          <span className="inline-flex items-center gap-1 text-xs text-[color:var(--color-inksub)]"><Rows3 size={13} aria-hidden="true" /> {CHEAT_SHEETS.length} sheets</span>
        </div>
      </div>
      <div className="space-y-4">
        {CHEAT_SHEETS.map((s) => (
          <div key={s.id} id={`sheet-${s.id}`}>
            <Sheet s={s} open={openIds.has(s.id)} onToggle={() => toggle(s.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
