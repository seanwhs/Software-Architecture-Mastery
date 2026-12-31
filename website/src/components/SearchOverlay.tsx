import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X, FileText, Network, BookMarked, AlertTriangle, Rows3, GraduationCap, Bot, ShieldAlert, Workflow, Scale, Brain, GitBranch } from "lucide-react";
import { searchSite, type SearchHit } from "../lib/search";
import { cn } from "../lib/utils";

const KIND_ICON: Record<string, typeof FileText> = {
  Book: FileText,
  Workbook: Rows3,
  Guide: GraduationCap,
  Tutorial: FileText,
  Glossary: BookMarked,
  "Field guide": Network,
  "Case study": AlertTriangle,
  "Cheat sheet": Rows3,
  Pattern: Workflow,
  Antipattern: AlertTriangle,
  "Quality attribute": Scale,
  Kata: Brain,
  "Design drill": Brain,
  "AI principle": Bot,
  "AI lesson": AlertTriangle,
  "Agent pattern": Workflow,
  "AI risk": ShieldAlert,
  "AI use case": GitBranch,
  "Loop stage": Workflow,
  "Autonomy rung": Bot,
};

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setQuery("");
      setHits([]);
      setActive(0);
      // let the overlay mount before focusing
      const t = window.setTimeout(() => inputRef.current?.focus(), 30);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    let cancelled = false;
    if (query.trim().length < 2) { setHits([]); setBusy(false); return; }
    setBusy(true);
    searchSite(query).then((res) => {
      if (!cancelled) { setHits(res); setActive(0); setBusy(false); }
    }).catch(() => !cancelled && setBusy(false));
    return () => { cancelled = true; };
  }, [query]);

  const visible = useMemo(() => hits.slice(0, 10), [hits]);

  if (!open) return null;

  const go = (hit: SearchHit) => { onClose(); void navigate(hit.route); };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 px-4 pt-[10vh] backdrop-blur-sm"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Search the course"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-[color:var(--color-line)] px-4 py-3">
          <Search size={17} className="shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />
          <input
            ref={inputRef}
            id="global-search-input"
            aria-label="Search query"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") { e.preventDefault(); onClose(); }
              else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, visible.length - 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              else if (e.key === "Enter" && visible[active]) { e.preventDefault(); go(visible[active]); }
            }}
            placeholder="Search books, tutorials, glossary, cases…"
            className="w-full bg-transparent text-sm outline-none placeholder:text-[color:var(--color-inksub)]"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="rounded-lg p-1.5 text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]">
            <X size={16} />
          </button>
        </div>
        <div className="max-h-[50vh] overflow-y-auto">
          {busy && <p className="px-4 py-6 text-center text-sm text-[color:var(--color-inksub)]">Searching…</p>}
          {!busy && query.trim().length >= 2 && visible.length === 0 && (
            <p className="px-4 py-6 text-center text-sm text-[color:var(--color-inksub)]">No matches for “{query}”.</p>
          )}
          {!busy && query.trim().length < 2 && (
            <p className="px-4 py-6 text-center text-sm text-[color:var(--color-inksub)]">Type at least two characters — searches the full course, offline.</p>
          )}
          <ul role="listbox" aria-label="Search results">
            {visible.map((hit, i) => {
              const Icon = KIND_ICON[hit.kind] ?? FileText;
              return (
                <li key={hit.route + i} role="option" aria-selected={i === active}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(hit)}
                    className={cn(
                      "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
                      i === active ? "bg-[color:var(--color-teal-soft)]" : "hover:bg-[color:var(--color-surface2)]",
                    )}
                  >
                    <Icon size={16} className="mt-0.5 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[color:var(--color-ink)]">{hit.title}</span>
                      <span className="block truncate text-xs text-[color:var(--color-inksub)]">{hit.snippet}</span>
                    </span>
                    <span className="ml-auto shrink-0 rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] px-2 py-0.5 text-[10px] font-semibold text-[color:var(--color-inksub)]">{hit.kind}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="flex items-center justify-between border-t border-[color:var(--color-line)] px-4 py-2 text-[11px] text-[color:var(--color-inksub)]">
          <span>↑ ↓ to move · Enter to open · Esc to close</span>
          <span>{hits.length} result{hits.length === 1 ? "" : "s"}</span>
        </div>
      </div>
    </div>
  );
}
