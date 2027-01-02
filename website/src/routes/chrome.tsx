import { BookOpen, BookMarked, Bot, Brain, Bug, Calculator, ChevronDown, Code2, FilePen, Gamepad2, Gauge, GraduationCap, Home, Import, LineChart, Menu, MessageSquare, Printer, Presentation, Scale, Search, Shapes, ShieldAlert, Spline, Swords, X, Network, Siren } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "../lib/utils";
import { SearchOverlay } from "../components/SearchOverlay";

type NavItem = { to: string; label: string; icon: typeof Home; desc?: string };

const LEARN: NavItem[] = [
  { to: "/ai-age", label: "Age of AI", icon: Bot, desc: "Why architecture matters more: loop, ladder, injection lab, OWASP" },
  { to: "/ops", label: "Field Ops", icon: Siren, desc: "Architecture in production: incidents, SLOs, capacity, cost, postmortems" },
  { to: "/books", label: "Books", icon: BookOpen, desc: "Main book, workbook, guides + field notes" },
  { to: "/tutorials", label: "Tutorials", icon: Code2, desc: "Build TaskFlow step by step, Parts 00–10" },
  { to: "/architecture", label: "Field guide", icon: Network, desc: "90 architecture topics with 4-language code" },
  { to: "/glossary", label: "Glossary", icon: BookMarked, desc: "250+ terms with flashcard study mode" },
  { to: "/quality", label: "Quality attributes", icon: Gauge, desc: "The -ilities: tactics, signals, tension web" },
  { to: "/training", label: "Training", icon: GraduationCap, desc: "Slide deck, trainer & student guides" },
];

const PRACTICE: NavItem[] = [
  { to: "/lab", label: "Live app", icon: Presentation, desc: "TaskFlow embedded, sandbox & reset controls" },
  { to: "/game", label: "StackTown", icon: Gamepad2, desc: "3D capacity-planning simulator" },
  { to: "/simulations", label: "Systems lab", icon: Spline, desc: "6 live sims: hash rings, breakers, LRU, CAP" },
  { to: "/quiz", label: "Quiz arena", icon: Brain, desc: "Timed rounds, streaks, explanations" },
  { to: "/playground", label: "Toolbox", icon: Calculator, desc: "Availability, queueing, cache, SLO & cost math" },
  { to: "/decisions", label: "Decision guides", icon: Scale, desc: "Twelve interactive architecture trade-off trees" },
  { to: "/katas", label: "Architecture katas", icon: Swords, desc: "14 timed scenarios with rubric self-scoring" },
  { to: "/interview", label: "Design drills", icon: MessageSquare, desc: "System-design interview trainer" },
  { to: "/cases", label: "Case studies", icon: ShieldAlert, desc: "18 outages to diagnose before revealing" },
];

const REFERENCE: NavItem[] = [
  { to: "/patterns", label: "Pattern atlas", icon: Shapes, desc: "80 patterns mapped with neighborhoods" },
  { to: "/antipatterns", label: "Antipatterns", icon: Bug, desc: "44 named failure modes + remedies" },
  { to: "/cheatsheets", label: "Cheat sheets", icon: Printer, desc: "28 printable quick references" },
  { to: "/adr", label: "ADR workshop", icon: FilePen, desc: "Build & export Architecture Decision Records" },
  { to: "/library", label: "Library", icon: Import, desc: "Your imported documents, stored locally" },
  { to: "/tracker", label: "Tracker", icon: LineChart, desc: "Mastery progress, exports, worksheets" },
];

const DROPDOWNS: Array<{ label: string; items: NavItem[] }> = [
  { label: "Learn", items: LEARN },
  { label: "Practice", items: PRACTICE },
  { label: "Reference", items: REFERENCE },
];

function Dropdown({ group, onNavigate }: { group: { label: string; items: NavItem[] }; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div ref={ref} className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={cn(
          "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
          open ? "bg-[color:var(--color-surface2)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)] hover:text-[color:var(--color-teal-deep)]",
        )}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      >
        {group.label}
        <ChevronDown size={13} aria-hidden="true" className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 w-72 pt-1">
          <div className="overflow-hidden rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-1.5 shadow-xl">
            {group.items.map(({ to, label, icon: Icon, desc }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => { setOpen(false); onNavigate?.(); }}
                className={({ isActive }) =>
                  cn(
                    "flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition-colors",
                    isActive ? "bg-[color:var(--color-teal-soft)]" : "hover:bg-[color:var(--color-surface2)]",
                  )
                }
              >
                <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-[color:var(--color-teal)]" />
                <span>
                  <span className="block text-sm font-semibold text-[color:var(--color-ink)]">{label}</span>
                  {desc && <span className="block text-[11px] leading-4 text-[color:var(--color-inksub)]">{desc}</span>}
                </span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    window.addEventListener("resize", onResize);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("resize", onResize); window.removeEventListener("keydown", onKey); };
  }, []);

  // close the mobile menu on navigation
  useEffect(() => { setOpen(false); }, [location.pathname]);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[color:var(--color-line)] bg-[color:var(--color-paper)]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-xl bg-[color:var(--color-teal)] font-[family-name:var(--font-num)] text-sm font-bold text-white">AM</span>
          <span className="leading-tight">
            <span className="block font-[family-name:var(--font-heading)] text-sm font-bold text-[color:var(--color-teal-deep)] sm:text-base">Architecture Mastery</span>
            <span className="block text-[10px] uppercase tracking-[0.16em] text-[color:var(--color-inksub)]">Draft Edition · FOSS</span>
          </span>
        </NavLink>
        <nav aria-label="Main navigation" className="hidden items-center gap-0.5 lg:flex">
          <NavLink to="/" end className={({ isActive }) => cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActive ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)] hover:text-[color:var(--color-teal-deep)]",
          )}>
            <Home size={15} aria-hidden="true" /> Home
          </NavLink>
          {DROPDOWNS.map((g) => <Dropdown key={g.label} group={g} />)}
          <NavLink to="/about" className={({ isActive }) => cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
            isActive ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)] hover:text-[color:var(--color-teal-deep)]",
          )}>
            <GraduationCap size={15} aria-hidden="true" /> About
          </NavLink>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search the course (Ctrl+K)"
            className="ml-1 flex items-center gap-2 rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-2.5 py-2 text-xs text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)] hover:text-[color:var(--color-teal-deep)]"
          >
            <Search size={14} aria-hidden="true" />
            <span className="hidden xl:inline">Search…</span>
            <kbd className="hidden rounded border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] px-1.5 font-[family-name:var(--font-num)] text-[10px] xl:inline">⌘K</kbd>
          </button>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search the course"
            className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-2"
          >
            <Search size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-2"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile navigation" className="max-h-[70vh] overflow-y-auto border-t border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-4 pb-4 lg:hidden">
          <MobileGroup title="Learn" items={LEARN} onNavigate={() => setOpen(false)} />
          <MobileGroup title="Practice" items={PRACTICE} onNavigate={() => setOpen(false)} />
          <MobileGroup title="Reference" items={REFERENCE} onNavigate={() => setOpen(false)} />
          <div className="mt-2 grid grid-cols-2 gap-1">
            <NavLink to="/" onClick={() => setOpen(false)} className={({ isActive }) => cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium",
              isActive ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)]",
            )}>
              <Home size={15} aria-hidden="true" /> Home
            </NavLink>
            <NavLink to="/about" onClick={() => setOpen(false)} className={({ isActive }) => cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium",
              isActive ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)]",
            )}>
              <GraduationCap size={15} aria-hidden="true" /> About
            </NavLink>
          </div>
        </nav>
      )}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

function MobileGroup({ title, items, onNavigate }: { title: string; items: NavItem[]; onNavigate?: () => void }) {
  return (
    <div className="py-2">
      <div className="mb-1 px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-inksub)]">{title}</div>
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
        {items.map(({ to, label, icon: Icon, desc }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) => cn(
              "flex items-start gap-2 rounded-xl px-3 py-2.5 transition-colors",
              isActive ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]",
            )}
          >
            <Icon size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>
              <span className="block text-sm font-medium text-[color:var(--color-ink)]">{label}</span>
              {desc && <span className="block text-[10px] leading-4 text-[color:var(--color-inksub)]">{desc}</span>}
            </span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-[color:var(--color-inksub)] sm:px-6 md:flex-row md:items-center md:justify-between">
        <p>
          <strong className="text-[color:var(--color-teal-deep)]">Architecture Mastery — Draft Edition</strong> · Code MIT · Text &amp; illustrations CC BY-SA 4.0
        </p>
        <p>
          Sean Wong · Enterprise Architect &amp; ACTA-certified Technical Trainer, Singapore · Runs fully client-side on GitHub Pages
        </p>
      </div>
    </footer>
  );
}
