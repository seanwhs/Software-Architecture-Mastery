import { BookOpen, Code2, Gamepad2, GraduationCap, Home, Import, LineChart, Menu, Presentation, X, Network } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { cn } from "../lib/utils";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/books", label: "Books", icon: BookOpen },
  { to: "/tutorials", label: "Tutorials", icon: Code2 },
  { to: "/architecture", label: "Architecture", icon: Network },
  { to: "/training", label: "Training", icon: GraduationCap },
  { to: "/lab", label: "Live App", icon: Presentation },
  { to: "/game", label: "Game", icon: Gamepad2 },
  { to: "/library", label: "Library", icon: Import },
  { to: "/tracker", label: "Tracker", icon: LineChart },
  { to: "/about", label: "About", icon: Menu },
];

function NavItems({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]"
                : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)] hover:text-[color:var(--color-teal-deep)]",
            )
          }
        >
          <Icon size={15} aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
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
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          <NavItems />
        </nav>
        <button
          type="button"
          className="rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-2 lg:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile navigation" className="border-t border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-4 pb-3 lg:hidden">
          <div className="grid grid-cols-2 gap-1 pt-2 sm:grid-cols-3">
            <NavItems onNavigate={() => setOpen(false)} />
          </div>
        </nav>
      )}
    </header>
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
