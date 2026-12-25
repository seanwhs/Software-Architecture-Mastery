import { cn } from "../../lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-5", className)} {...props} />;
}

export function CardTeal({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <Card className={cn("border-l-4 border-l-[color:var(--color-teal)]", className)} {...props} />;
}

export function CardOrange({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <Card className={cn("border-l-4 border-l-[color:var(--color-orange)] bg-[color:var(--color-orange-soft)]", className)} {...props} />;
}

export function Badge({ className, tone = "teal", ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: "teal" | "orange" | "muted" }) {
  const tones = {
    teal: "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)] border-[#bcd8d3]",
    orange: "bg-[color:var(--color-orange-soft)] text-[color:var(--color-orange-deep)] border-[#f0c7ae]",
    muted: "bg-[color:var(--color-surface2)] text-[color:var(--color-inksub)] border-[color:var(--color-line)]",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide", tones[tone], className)} {...props} />
  );
}

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-[color:var(--color-surface2)]", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-[color:var(--color-teal)] transition-all" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function SectionTitle({ kicker, title, sub }: { kicker?: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      {kicker && <div className="kicker mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[color:var(--color-orange)]">{kicker}</div>}
      <h1 className="font-[family-name:var(--font-heading)] text-2xl font-bold text-[color:var(--color-teal-deep)] sm:text-3xl">{title}</h1>
      {sub && <p className="mt-2 max-w-3xl text-sm text-[color:var(--color-inksub)]">{sub}</p>}
    </div>
  );
}
