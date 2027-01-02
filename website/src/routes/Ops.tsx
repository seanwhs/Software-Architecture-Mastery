/** Field Ops — "Architecture in Production" wing (v4.0).
 *  The run-half of the discipline: incident command, SLO & error-budget lab,
 *  capacity & queueing lab, cost architecture, deployment-strategy simulator,
 *  strangler execution with cutover gates, on-call & toil, a blameless
 *  postmortem builder (exports markdown) and a readiness checklist.
 *  All math is deterministic and lives in lib/ops.ts; progress stores locally. */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity, AlertTriangle, ArrowRight, CheckCircle2, ClipboardList, Coins, Download,
  ExternalLink, FileText, Gauge, HeartPulse, ListChecks, RotateCcw, Rocket, ShieldCheck,
  Siren, Timer, TrendingDown, Users,
} from "lucide-react";
import { Badge, Card, CardOrange, CardTeal, Progress, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import {
  CUTOVER_GATES, DEPLOY_STRATEGIES, FINOPS_GUARDRAILS, INCIDENT_ROLES, ONCALL_RULES,
  OPS_CHECKLIST, OPS_GLOSSARY_EXTRA, OPS_INCIDENTS, OPS_PRINCIPLES, OPS_SOURCES,
  PLAYBOOK_STEPS, POSTMORTEM_SECTIONS, SEVERITY_MATRIX, SHEDDING_LADDER, SLI_EXAMPLES,
  STRANGLER_STAGES, TOIL_SOURCES, burnAlerts, burnRate, erlangC, headroomVerdict,
  rolloutModel, sloBudget, toilBudget, unitEconomics,
} from "../lib/ops";

/* ---------- local persistence (shape-validated — the v3 lesson) ---------- */
const STORE_KEY = "am.ops.v1";
interface PmDraft { id: string; title: string; sev: string; at: string; sections: Record<string, string> }
interface OpsStore { done?: unknown; gates?: unknown; checklist?: unknown; postmortems?: unknown }
const loadStore = (): Required<{ done: string[]; gates: string[]; checklist: string[]; postmortems: PmDraft[] }> => {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORE_KEY) ?? "") as OpsStore | null;
    return {
      done: Array.isArray(raw?.done) ? (raw?.done as unknown[]).filter((x): x is string => typeof x === "string") : [],
      gates: Array.isArray(raw?.gates) ? (raw?.gates as unknown[]).filter((x): x is string => typeof x === "string") : [],
      checklist: Array.isArray(raw?.checklist) ? (raw?.checklist as unknown[]).filter((x): x is string => typeof x === "string") : [],
      postmortems: Array.isArray(raw?.postmortems)
        ? (raw?.postmortems as unknown[]).filter((x): x is PmDraft =>
            !!x && typeof x === "object" && typeof (x as PmDraft).id === "string" && typeof (x as PmDraft).sections === "object")
        : [],
    };
  } catch { return { done: [], gates: [], checklist: [], postmortems: [] }; }
};
const saveStore = (v: { done: string[]; gates: string[]; checklist: string[]; postmortems: PmDraft[] }) => {
  try { window.localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch { /* storage blocked */ }
};

const fmt = (n: number, digits = 2) =>
  Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: digits }) : "—";

function download(name: string, text: string, mime = "text/markdown") {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

/* ---------- small building blocks ---------- */
function Lab({ id, title, icon: Icon, children, blurb, done, onRun }: {
  id: string; title: string; icon: typeof Gauge; children: React.ReactNode; blurb: string;
  done: boolean; onRun: () => void;
}) {
  return (
    <CardTeal id={`lab-${id}`} className="scroll-mt-28">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon size={18} aria-hidden="true" className="shrink-0 text-[color:var(--color-teal)]" />
          <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]">{title}</h3>
        </div>
        {done && <Badge tone="teal"><CheckCircle2 size={12} aria-hidden="true" className="mr-1" /> lab run</Badge>}
      </div>
      <p className="mb-4 text-sm leading-relaxed text-[color:var(--color-inksub)]">{blurb}</p>
      {children}
      <button type="button" onClick={onRun} className="sr-only" aria-label={`Mark ${title} lab as run`}>run</button>
    </CardTeal>
  );
}

function Out({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" | "bad" }) {
  const toneCls = tone === "good" ? "text-[color:var(--color-teal-deep)]"
    : tone === "warn" ? "text-[color:var(--color-orange-deep)]"
    : tone === "bad" ? "text-red-700" : "text-[color:var(--color-ink)]";
  return (
    <div className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/60 px-3 py-2">
      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-inksub)]">{label}</div>
      <div className={cn("font-[family-name:var(--font-num)] text-lg font-bold", toneCls)}>{value}</div>
    </div>
  );
}

function Field({ label, value, onChange, min, max, step = 1, suffix }: {
  label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; suffix?: string;
}) {
  const id = useMemo(() => `ops-f-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`, [label]);
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-xs font-semibold text-[color:var(--color-ink)]">{label}</label>
        <span className="font-[family-name:var(--font-num)] text-xs font-bold text-[color:var(--color-teal-deep)]">{value}{suffix}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))} className="mt-1 w-full accent-[color:var(--color-teal)]" />
    </div>
  );
}

/* ==================================================================== */
export default function Ops() {
  const [store, setStore] = useState(loadStore);
  const [active, setActive] = useState("");
  const [tag, setTag] = useState<string>("all");
  const [revealed, setRevealed] = useState<string[]>([]);
  // SLO lab
  const [sloTarget, setSloTarget] = useState(99.9);
  const [sloRps, setSloRps] = useState(500);
  const [shortBurn, setShortBurn] = useState(6);
  const [longBurn, setLongBurn] = useState(6);
  // capacity lab
  const [arrival, setArrival] = useState(80);
  const [service, setService] = useState(0.02);
  const [servers, setServers] = useState(4);
  // rollout lab
  const [strategy, setStrategy] = useState("canary");
  const [fleet, setFleet] = useState(200);
  const [badProb, setBadProb] = useState(10);
  const [mttd, setMttd] = useState(10);
  const [rpm, setRpm] = useState(40000);
  // cost lab
  const [reqsM, setReqsM] = useState(30);
  const [computeCost, setComputeCost] = useState(8);
  const [egressGb, setEgressGb] = useState(600);
  const [fixed, setFixed] = useState(450);
  const [revenue, setRevenue] = useState(2200);
  // toil lab
  const [engineers, setEngineers] = useState(6);
  const [toilHours, setToilHours] = useState(95);
  // postmortem builder
  const [pmTitle, setPmTitle] = useState("");
  const [pmSev, setPmSev] = useState("SEV-2");
  const [pmBody, setPmBody] = useState<Record<string, string>>({});
  const [pmCopied, setPmCopied] = useState(false);
  const fileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => { for (const e of entries) if (e.isIntersecting) setActive(e.target.id); },
      { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll("section[id]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const markDone = (id: string) => {
    setStore((s) => {
      if (s.done.includes(id)) return s;
      const next = { ...s, done: [...s.done, id] };
      saveStore(next);
      return next;
    });
  };
  const toggleList = (key: "gates" | "checklist", id: string) => {
    setStore((s) => {
      const list = s[key];
      const next = { ...s, [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] };
      saveStore(next);
      return next;
    });
  };

  /* --- derived lab results --- */
  const target = sloTarget / 100;
  const budget = useMemo(() => sloBudget(target, 28, sloRps * 86400), [target, sloRps]);
  const alerts = useMemo(() => burnAlerts(shortBurn, longBurn), [shortBurn, longBurn]);
  const burnNow = useMemo(() => burnRate(target, 1, Math.round(sloRps * 3600 * 0.001 * shortBurn), sloRps * 3600), [target, sloRps, shortBurn]);
  const queue = useMemo(() => erlangC(arrival, service, servers), [arrival, service, servers]);
  const headroom = useMemo(() => headroomVerdict(queue.utilization), [queue.utilization]);
  const chosen = DEPLOY_STRATEGIES.find((s) => s.id === strategy) ?? DEPLOY_STRATEGIES[0]!;
  const rollout = useMemo(() => rolloutModel(chosen, fleet, badProb / 100, mttd, rpm), [chosen, fleet, badProb, mttd, rpm]);
  const rolloutAll = useMemo(() => DEPLOY_STRATEGIES.map((s) => ({ s, r: rolloutModel(s, fleet, badProb / 100, mttd, rpm) })), [fleet, badProb, mttd, rpm]);
  const econ = useMemo(() => unitEconomics({
    monthlyRequests: reqsM * 1_000_000, computePerMillion: computeCost,
    storageGb: 250, storagePerGbMonth: 0.02, egressGb, egressPerGb: 0.09,
    fixedMonthly: fixed, revenueMonthly: revenue,
  }), [reqsM, computeCost, egressGb, fixed, revenue]);
  const toil = useMemo(() => toilBudget(engineers, toilHours), [engineers, toilHours]);

  const gatePct = Math.round((store.gates.length / CUTOVER_GATES.length) * 100);
  const checkPct = Math.round((store.checklist.length / OPS_CHECKLIST.length) * 100);
  const labsPct = Math.round((store.done.length / 5) * 100);

  const incidents = useMemo(
    () => (tag === "all" ? OPS_INCIDENTS : OPS_INCIDENTS.filter((i) => i.tags.includes(tag))),
    [tag]);

  const pmMarkdown = () => [
    `# Postmortem — ${pmTitle || "Untitled incident"}`,
    "",
    `**Severity:** ${pmSev}  ·  **Date:** ${new Date().toISOString().slice(0, 10)}  ·  **Blameless review**`,
    "",
    ...POSTMORTEM_SECTIONS.map((s) => `## ${s.title}\n\n${(pmBody[s.id] ?? "").trim() || "_(to be filled)_"}\n`),
    "---",
    "_Generated with the Architecture Mastery Field Ops postmortem builder._",
  ].join("\n");

  const savePm = () => {
    const draft: PmDraft = {
      id: `pm-${Date.now()}`, title: pmTitle || "Untitled incident", sev: pmSev,
      at: new Date().toISOString(), sections: { ...pmBody },
    };
    setStore((s) => {
      const next = { ...s, postmortems: [draft, ...s.postmortems].slice(0, 5) };
      saveStore(next);
      return next;
    });
    markDone("postmortem");
  };

  const copyPm = async () => {
    try {
      await navigator.clipboard.writeText(pmMarkdown());
      setPmCopied(true);
      window.setTimeout(() => setPmCopied(false), 1600);
    } catch { /* clipboard blocked */ }
  };

  const tagList = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of OPS_INCIDENTS) for (const t of i.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t]) => t);
  }, []);

  const SECTIONS = [
    { id: "thesis", label: "Why" },
    { id: "principles", label: "Principles" },
    { id: "playbook", label: "Playbook" },
    { id: "incidents", label: "Incidents" },
    { id: "slo", label: "SLO lab" },
    { id: "capacity", label: "Capacity" },
    { id: "rollout", label: "Rollouts" },
    { id: "cost", label: "Cost" },
    { id: "migration", label: "Migration" },
    { id: "oncall", label: "On-call" },
    { id: "postmortem", label: "Postmortem" },
    { id: "checklist", label: "Checklist" },
    { id: "sources", label: "Sources" },
  ];

  return (
    <div className="space-y-10">
      {/* ---------- hero ---------- */}
      <section id="thesis" className="overflow-hidden rounded-3xl border border-[color:var(--color-line)] bg-gradient-to-br from-[color:var(--color-teal-deep)] to-[color:var(--color-teal)] px-6 py-10 text-white sm:px-10">
        <div className="kicker mb-2 text-xs font-bold uppercase tracking-[0.18em] text-white/80">Field Ops · v4.0 wing</div>
        <h1 className="max-w-3xl font-[family-name:var(--font-heading)] text-3xl font-bold leading-tight sm:text-4xl">
          Architecture in Production
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/90">
          The diagram is not the system. Half the discipline lives after the first deploy: SLOs and error
          budgets, incident command, capacity and cost, migration execution, on-call design — and the craft
          of the blameless postmortem. Twelve sourced real-world incidents anchor every claim.
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-xs">
          {["12 sourced incidents", "5 interactive labs", "postmortem builder", "26-point readiness checklist", "22 field-guide topics"].map((chip) => (
            <span key={chip} className="rounded-full bg-white/15 px-3 py-1 font-semibold">{chip}</span>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link to="/quiz" className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-[color:var(--color-teal-deep)] hover:bg-white/90">
            Quiz: ops &amp; reliability <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <Link to="/architecture" className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">
            22 Field Ops topics in the field guide <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* ---------- section nav ---------- */}
      <nav aria-label="Field Ops sections" className="sticky top-[57px] z-30 -mx-4 overflow-x-auto border-b border-[color:var(--color-line)] bg-[color:var(--color-paper)]/95 px-4 py-2 backdrop-blur no-print sm:mx-0 sm:rounded-2xl sm:border">
        <div className="flex gap-1.5 text-xs">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}
              className={cn("whitespace-nowrap rounded-full px-3 py-1.5 font-semibold transition-colors",
                active === s.id ? "bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]")}>
              {s.label}
            </a>
          ))}
        </div>
      </nav>

      {/* ---------- progress ---------- */}
      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-[color:var(--color-inksub)]"><span>Labs run</span><span>{store.done.length}/5</span></div>
            <Progress value={labsPct} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-[color:var(--color-inksub)]"><span>Cutover gates signed</span><span>{store.gates.length}/{CUTOVER_GATES.length}</span></div>
            <Progress value={gatePct} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-[color:var(--color-inksub)]"><span>Readiness checklist</span><span>{store.checklist.length}/{OPS_CHECKLIST.length}</span></div>
            <Progress value={checkPct} />
          </div>
        </div>
        <p className="mt-3 text-xs text-[color:var(--color-inksub)]">Progress is stored locally only ({STORE_KEY}) — nothing leaves your browser.</p>
      </Card>

      {/* ---------- principles ---------- */}
      <section id="principles" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="The run-half" title="Twelve principles for production" sub="The design-half of architecture has SOLID and CAP; the run-half has these. Each one is priced in a sourced incident below." />
        <div className="grid gap-4 md:grid-cols-2">
          {OPS_PRINCIPLES.map((p) => (
            <CardTeal key={p.id}>
              <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[color:var(--color-inksub)]">{p.body}</p>
              <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-ink)]"><strong>Example:</strong> {p.example}</p>
            </CardTeal>
          ))}
        </div>
      </section>

      {/* ---------- playbook ---------- */}
      <section id="playbook" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Incident command" title="The first 120 seconds, by design" sub="Incidents are certain; their cost is not. Roles named aloud, severity from a matrix, mitigation before truth, comms on cadence — the playbook is architecture for the day something breaks." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><Users size={16} aria-hidden="true" /> The five roles</h3>
            <div className="space-y-3">
              {INCIDENT_ROLES.map((r) => (
                <div key={r.role} className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50 p-3">
                  <div className="text-sm font-bold text-[color:var(--color-teal-deep)]">{r.role}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-inksub)]"><strong className="text-[color:var(--color-ink)]">Owns:</strong> {r.owns}</p>
                  <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-inksub)]"><strong className="text-[color:var(--color-orange-deep)]">Fails when:</strong> {r.failsWhen}</p>
                </div>
              ))}
            </div>
          </Card>
          <div className="space-y-4">
            <Card>
              <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><Siren size={16} aria-hidden="true" /> Severity matrix</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[color:var(--color-line)] text-[color:var(--color-inksub)]">
                      <th className="py-2 pr-2 font-semibold">Sev</th><th className="py-2 pr-2 font-semibold">Definition</th>
                      <th className="py-2 pr-2 font-semibold">Response</th><th className="py-2 pr-2 font-semibold">Comms</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SEVERITY_MATRIX.map((s) => (
                      <tr key={s.sev} className="border-b border-[color:var(--color-line)]/60 align-top">
                        <td className="py-2 pr-2 font-[family-name:var(--font-num)] font-bold text-[color:var(--color-orange-deep)]">{s.sev}</td>
                        <td className="py-2 pr-2">{s.definition}</td>
                        <td className="py-2 pr-2">{s.response}</td>
                        <td className="py-2 pr-2">{s.comms}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card>
              <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><Activity size={16} aria-hidden="true" /> The seven steps</h3>
              <ol className="space-y-2">
                {PLAYBOOK_STEPS.map((p, i) => (
                  <li key={p.step} className="flex gap-2.5 text-sm">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[color:var(--color-teal-soft)] font-[family-name:var(--font-num)] text-[10px] font-bold text-[color:var(--color-teal-deep)]">{i + 1}</span>
                    <span><strong className="text-[color:var(--color-teal-deep)]">{p.step}.</strong> <span className="text-[color:var(--color-inksub)]">{p.detail}</span></span>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      </section>

      {/* ---------- incidents ---------- */}
      <section id="incidents" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Sourced incident library" title="Twelve real outages, twelve guards"
          sub="Each entry links its published source. Practice the habit: read the timeline, predict the contributing factors, then reveal the guardrail the industry learned." />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter incidents by tag">
          <button type="button" onClick={() => setTag("all")}
            className={cn("rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
              tag === "all" ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "border-[color:var(--color-line)] text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]")}>
            all ({OPS_INCIDENTS.length})
          </button>
          {tagList.map((t) => (
            <button key={t} type="button" onClick={() => setTag(t)}
              className={cn("rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                tag === t ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "border-[color:var(--color-line)] text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]")}>
              {t}
            </button>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {incidents.map((inc) => {
            const open = revealed.includes(inc.id);
            return (
              <Card key={inc.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-inksub)]">{inc.date} · {inc.sector}</div>
                    <h3 className="font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]">{inc.org}</h3>
                  </div>
                  <Badge tone="orange">{inc.duration}</Badge>
                </div>
                <p className="mt-2 text-sm font-semibold text-[color:var(--color-ink)]">{inc.impact}</p>
                <p className="mt-2 text-sm leading-relaxed text-[color:var(--color-inksub)]"><strong className="text-[color:var(--color-ink)]">Root cause:</strong> {inc.rootCause}</p>
                {open && (
                  <div className="mt-3 space-y-2 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50 p-3">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-orange-deep)]">Contributing factors</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-[color:var(--color-inksub)]">
                        {inc.contributing.map((c) => <li key={c}>{c}</li>)}
                      </ul>
                    </div>
                    <p className="text-xs leading-relaxed text-[color:var(--color-inksub)]"><strong className="text-[color:var(--color-ink)]">Lesson:</strong> {inc.lesson}</p>
                    <p className="text-xs leading-relaxed text-[color:var(--color-inksub)]"><strong className="text-[color:var(--color-teal-deep)]">The guard:</strong> {inc.guard}</p>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={() => setRevealed((r) => r.includes(inc.id) ? r.filter((x) => x !== inc.id) : [...r, inc.id])}
                    aria-expanded={open}>
                    {open ? "Hide analysis" : "Reveal analysis"}
                  </Button>
                  <a href={inc.source[1]} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[color:var(--color-teal-deep)] underline hover:opacity-80">
                    {inc.source[0]} <ExternalLink size={11} aria-hidden="true" />
                  </a>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* ---------- SLO lab ---------- */}
      <section id="slo" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Lab 1" title="SLO & error-budget explorer"
          sub="Pick a target and traffic, see what the budget buys — then drive the burn-rate windows and watch the alert policy decide: page, ticket, or quiet." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Lab id="slo-lab" title="Budget math" icon={Gauge} blurb="Budget = (1 − target) × 28 days × traffic. Full-outage minutes is the intuition; per-day failures is the reality." done={store.done.includes("slo-lab")} onRun={() => markDone("slo-lab")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SLO target (%)" value={sloTarget} onChange={setSloTarget} min={99} max={99.99} step={0.01} suffix="%" />
              <Field label="Traffic (requests/sec)" value={sloRps} onChange={setSloRps} min={10} max={20000} step={10} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Out label="Budget (requests / 28d)" value={fmt(budget.budgetRequests, 0)} />
              <Out label="Full-outage minutes" value={fmt(budget.budgetMinutes, 0)} tone="warn" />
              <Out label="Allowed bad / day" value={fmt(budget.perDay, 0)} />
              <Out label="Sustainable bad rate" value={`${fmt((1 - target) * 100, 3)}%`} />
            </div>
          </Lab>
          <Lab id="burn-lab" title="Burn-rate alert policy" icon={Timer} blurb="Multiwindow, multi-burn: a page fires only when the short window AND the long window agree the budget is burning fast (SRE Workbook ch. 5). Drive the two windows and watch the verdict." done={store.done.includes("burn-lab")} onRun={() => markDone("burn-lab")}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Short-window burn (×)" value={shortBurn} onChange={setShortBurn} min={0} max={20} step={0.5} suffix="×" />
              <Field label="Long-window burn (×)" value={longBurn} onChange={setLongBurn} min={0} max={20} step={0.5} suffix="×" />
            </div>
            <div className="mt-4 space-y-1.5">
              {alerts.map((a) => (
                <div key={a.name} className={cn("flex items-center justify-between rounded-xl border px-3 py-2 text-xs",
                  a.fires ? "border-[color:var(--color-orange)] bg-[color:var(--color-orange-soft)]" : "border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50")}>
                  <span className="font-semibold text-[color:var(--color-ink)]">{a.name}</span>
                  <span className={cn("font-bold", a.fires ? "text-[color:var(--color-orange-deep)]" : "text-[color:var(--color-inksub)]")}>
                    {a.fires ? `→ ${a.sev.toUpperCase()}` : "quiet"}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-[color:var(--color-inksub)]">Current 1h pace vs. budget: {fmt(burnNow, 1)}× sustainable.</p>
          </Lab>
        </div>
        <Card>
          <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><HeartPulse size={16} aria-hidden="true" /> SLI patterns that survive contact with users</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[color:var(--color-line)] text-[color:var(--color-inksub)]">
                  <th className="py-2 pr-2 font-semibold">SLI</th><th className="py-2 pr-2 font-semibold">Good event</th>
                  <th className="py-2 pr-2 font-semibold">Bad event</th><th className="py-2 font-semibold">Watch for</th>
                </tr>
              </thead>
              <tbody>
                {SLI_EXAMPLES.map((s) => (
                  <tr key={s.name} className="border-b border-[color:var(--color-line)]/60 align-top">
                    <td className="py-2 pr-2 font-bold text-[color:var(--color-teal-deep)]">{s.name}</td>
                    <td className="py-2 pr-2">{s.good}</td>
                    <td className="py-2 pr-2">{s.bad}</td>
                    <td className="py-2">{s.watchFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* ---------- capacity lab ---------- */}
      <section id="capacity" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Lab 2" title="Capacity & queueing lab"
          sub="Little's Law and Erlang-C, live: watch wait time explode as utilization approaches the knee — then apply the headroom verdict and the shedding ladder." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Lab id="cap-lab" title="Queueing explorer (M/M/c)" icon={TrendingDown} blurb="Arrival rate × service time = offered load. Past ~70% utilization the wait curve goes vertical: this is the knee every capacity plan must respect." done={store.done.includes("cap-lab")} onRun={() => markDone("cap-lab")}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Arrivals /sec" value={arrival} onChange={setArrival} min={1} max={500} />
              <Field label="Service time (sec)" value={service} onChange={setService} min={0.002} max={0.2} step={0.002} />
              <Field label="Servers" value={servers} onChange={setServers} min={1} max={40} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Out label="Offered load (Erlangs)" value={fmt(queue.offeredLoad)} />
              <Out label="Utilization" value={`${fmt(queue.utilization * 100, 1)}%`} tone={queue.utilization > 0.75 ? "bad" : queue.utilization > 0.5 ? "warn" : "good"} />
              <Out label="Waiting probability" value={Number.isFinite(queue.probWait) ? `${fmt(queue.probWait * 100, 1)}%` : "—"} />
              <Out label="Avg wait (sec)" value={fmt(queue.waitSec)} tone={queue.waitSec > 0.5 ? "bad" : undefined} />
            </div>
            <div className={cn("mt-3 rounded-xl border px-3 py-2 text-xs font-semibold",
              headroom.tone === "bad" ? "border-red-300 bg-red-50 text-red-700"
                : headroom.tone === "warn" ? "border-[color:var(--color-orange)] bg-[color:var(--color-orange-soft)] text-[color:var(--color-orange-deep)]"
                : "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]")}>
              {headroom.verdict}
            </div>
          </Lab>
          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><ShieldCheck size={16} aria-hidden="true" /> The load-shedding ladder</h3>
            <p className="mb-3 text-sm text-[color:var(--color-inksub)]">Agreed before the storm: overload degrades in this order, protecting the invariant core last.</p>
            <ol className="space-y-2.5">
              {SHEDDING_LADDER.map((r) => (
                <li key={r.rung} className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50 p-3">
                  <div className="text-sm font-bold text-[color:var(--color-teal-deep)]">{r.rung}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-inksub)]">{r.detail}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </section>

      {/* ---------- rollout lab ---------- */}
      <section id="rollout" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Lab 3" title="Deployment-strategy simulator"
          sub="The blast radius of a bad build is a design choice. Compare strategies on expected bad-user-minutes given your fleet, your bad-build rate and your detection time." />
        <Lab id="rollout-lab" title="Blast radius model" icon={Rocket} blurb="Model: P(bad build) × exposed users × (detect + rollback). Assumptions are printed — this is a comparisons tool, not a forecast." done={store.done.includes("rollout-lab")} onRun={() => markDone("rollout-lab")}>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose deployment strategy">
                {DEPLOY_STRATEGIES.map((s) => (
                  <button key={s.id} type="button" onClick={() => setStrategy(s.id)}
                    className={cn("rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                      strategy === s.id ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]" : "border-[color:var(--color-line)] text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]")}>
                    {s.name}
                  </button>
                ))}
              </div>
              <p className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50 p-3 text-xs leading-relaxed text-[color:var(--color-inksub)]">
                <strong className="text-[color:var(--color-ink)]">{chosen.name}:</strong> {chosen.summary}<br />
                <strong className="text-[color:var(--color-orange-deep)]">Watch for:</strong> {chosen.watchFor}
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Fleet size (nodes)" value={fleet} onChange={setFleet} min={2} max={2000} />
                <Field label="Bad-build probability (%)" value={badProb} onChange={setBadProb} min={0} max={50} />
                <Field label="Time-to-detect (min)" value={mttd} onChange={setMttd} min={1} max={60} />
                <Field label="Traffic (req/min)" value={rpm} onChange={setRpm} min={100} max={500000} step={100} />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[color:var(--color-line)] text-[color:var(--color-inksub)]">
                    <th className="py-2 pr-2 font-semibold">Strategy</th>
                    <th className="py-2 pr-2 font-semibold">Detect (min)</th>
                    <th className="py-2 pr-2 font-semibold">Bad user-min (E)</th>
                    <th className="py-2 pr-2 font-semibold">Bad requests (E)</th>
                    <th className="py-2 font-semibold">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {rolloutAll.map(({ s, r }) => (
                    <tr key={s.id} className={cn("border-b border-[color:var(--color-line)]/60", s.id === strategy && "bg-[color:var(--color-teal-soft)]/60")}>
                      <td className="py-2 pr-2 font-bold text-[color:var(--color-teal-deep)]">{s.name}</td>
                      <td className="py-2 pr-2 font-[family-name:var(--font-num)]">{fmt(r.detectMinutes, 1)}</td>
                      <td className="py-2 pr-2 font-[family-name:var(--font-num)]">{fmt(r.badUserMinutes, 0)}</td>
                      <td className="py-2 pr-2 font-[family-name:var(--font-num)]">{fmt(r.badRequests, 0)}</td>
                      <td className="py-2 font-[family-name:var(--font-num)]">{s.costMultiplier}×</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[11px] text-[color:var(--color-inksub)]">
                Chosen strategy: exposure {Math.round(chosen.exposure * 100)}% of fleet, rollback {chosen.rollbackMinutes} min →
                expected {fmt(rollout.badUserMinutes, 0)} bad user-minutes per bad build.
              </p>
            </div>
          </div>
        </Lab>
      </section>

      {/* ---------- cost ---------- */}
      <section id="cost" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Lab 4" title="Cost architecture & unit economics"
          sub="Cost per request is an architecture output. Drive the model, read the shares, and treat a 3× growth jump as an architecture signal — not a budget line." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Lab id="cost-lab" title="Unit-economics calculator" icon={Coins} blurb="Compute + storage + egress + fixed, divided by real traffic. The 50/30/20 shape is a sanity check, not a law: fixed-heavy bills mean scale will fix them; compute-heavy bills mean the design won't." done={store.done.includes("cost-lab")} onRun={() => markDone("cost-lab")}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Traffic (M requests / month)" value={reqsM} onChange={setReqsM} min={1} max={2000} />
              <Field label="Compute ($ / M requests)" value={computeCost} onChange={setComputeCost} min={0.5} max={80} step={0.5} />
              <Field label="Egress (GB / month)" value={egressGb} onChange={setEgressGb} min={10} max={10000} />
              <Field label="Fixed infra ($ / month)" value={fixed} onChange={setFixed} min={0} max={5000} step={10} />
              <Field label="Revenue ($ / month)" value={revenue} onChange={setRevenue} min={0} max={20000} step={50} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Out label="Infra total ($/mo)" value={`$${fmt(econ.total, 0)}`} />
              <Out label="Cost / 1k requests" value={`$${fmt(econ.perRequest * 1000, 4)}`} />
              <Out label="Cost / M requests" value={`$${fmt(econ.perMillion, 0)}`} />
              <Out label="Gross margin" value={`${fmt(econ.marginPct, 1)}%`} tone={econ.marginPct < 0 ? "bad" : econ.marginPct < 40 ? "warn" : "good"} />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
              {(["compute", "data", "fixed"] as const).map((k) => (
                <div key={k} className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50 px-2 py-2">
                  <div className="font-[family-name:var(--font-num)] text-base font-bold text-[color:var(--color-teal-deep)]">{fmt(econ.shares[k], 0)}%</div>
                  <div className="text-[10px] uppercase tracking-[0.14em] text-[color:var(--color-inksub)]">{k === "data" ? "storage+egress" : k}</div>
                </div>
              ))}
            </div>
          </Lab>
          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><ClipboardList size={16} aria-hidden="true" /> FinOps guardrails (FinOps Foundation)</h3>
            <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-[color:var(--color-inksub)]">
              {FINOPS_GUARDRAILS.map((g) => <li key={g}>{g}</li>)}
            </ul>
          </Card>
        </div>
      </section>

      {/* ---------- migration ---------- */}
      <section id="migration" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Lab 5 · execution" title="Strangler execution: six stages, seven gates"
          sub="Migrations fail in the cutover, not the build. Advance through gates you can stop at; the worst case is 'hold here', never 'point of no return'. Sign each gate to see the migration move." />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            {STRANGLER_STAGES.map((st, i) => {
              const activeStage = Math.min(STRANGLER_STAGES.length, Math.floor((store.gates.length / CUTOVER_GATES.length) * STRANGLER_STAGES.length) + 1);
              const reached = i + 1 <= activeStage;
              return (
                <Card key={st.id} className={cn("transition-colors", reached && "border-l-4 border-l-[color:var(--color-teal)]")}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-[family-name:var(--font-heading)] text-sm font-bold text-[color:var(--color-teal-deep)]">{st.title}</h3>
                    {reached && <Badge tone="teal">in play</Badge>}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-inksub)]">{st.goal}</p>
                  <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-[color:var(--color-inksub)]">
                    {st.signals.map((sig) => <li key={sig}>{sig}</li>)}
                  </ul>
                  <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-orange-deep)]"><strong>Trap:</strong> {st.trap}</p>
                </Card>
              );
            })}
          </div>
          <div className="space-y-4">
            <Card>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><ListChecks size={16} aria-hidden="true" /> Cutover gates</h3>
                <span className="font-[family-name:var(--font-num)] text-xs font-bold text-[color:var(--color-inksub)]">{store.gates.length}/{CUTOVER_GATES.length}</span>
              </div>
              <Progress value={gatePct} className="mb-3" />
              <div className="space-y-1.5">
                {CUTOVER_GATES.map((g, i) => {
                  const checked = store.gates.includes(g.gate);
                  return (
                    <label key={g.gate} htmlFor={`gate-${i}`} className={cn("flex cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-xs transition-colors",
                      checked ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]" : "border-[color:var(--color-line)] hover:bg-[color:var(--color-surface2)]")}>
                      <input id={`gate-${i}`} type="checkbox" checked={checked} aria-label={`Cutover gate: ${g.gate}`} onChange={() => toggleList("gates", g.gate)}
                        className="mt-0.5 accent-[color:var(--color-teal)]" />
                      <span><strong className="text-[color:var(--color-ink)]">{g.gate}</strong> — <span className="text-[color:var(--color-inksub)]">{g.pass}</span></span>
                    </label>
                  );
                })}
              </div>
            </Card>
            <CardOrange>
              <h3 className="mb-2 flex items-center gap-2 font-[family-name:var(--font-heading)] text-sm font-bold text-[color:var(--color-orange-deep)]"><AlertTriangle size={15} aria-hidden="true" /> The dual-write warning</h3>
              <p className="text-xs leading-relaxed text-[color:var(--color-inksub)]">
                Dual-writes are the migration shortcut that becomes permanent: partial failures create silent drift between the two systems.
                Run change data capture with a measured lag SLO and a reconciliation job instead — see the CDC topic in the{" "}
                <Link to="/architecture" className="underline">field guide</Link>.
              </p>
            </CardOrange>
          </div>
        </div>
      </section>

      {/* ---------- on-call & toil ---------- */}
      <section id="oncall" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="The human system" title="On-call & toil are architecture made visible"
          sub="Page volume, alert quality and escalation paths reflect how well services were carved and instrumented. If the rotation drowns, the fix is architectural." />
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 flex items-center gap-2 font-[family-name:var(--font-heading)] text-base font-bold text-[color:var(--color-teal-deep)]"><Siren size={16} aria-hidden="true" /> Eight on-call rules</h3>
            <ul className="space-y-2">
              {ONCALL_RULES.map((r) => (
                <li key={r.rule} className="text-sm"><strong className="text-[color:var(--color-teal-deep)]">{r.rule}.</strong> <span className="text-[color:var(--color-inksub)]">{r.why}</span></li>
              ))}
            </ul>
          </Card>
          <Lab id="toil-lab" title="Toil-budget calculator" icon={Timer} blurb="The SRE convention caps operational toil at ~50% of engineering time. Beyond the cap, stop feature work and fund the automation backlog — the cap is the point." done={store.done.includes("toil-lab")} onRun={() => markDone("toil-lab")}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Engineers" value={engineers} onChange={setEngineers} min={1} max={40} />
              <Field label="Toil (hours / week, team)" value={toilHours} onChange={setToilHours} min={0} max={320} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Out label="Toil share" value={`${fmt(toil.pct, 0)}%`} tone={toil.pct > 50 ? "bad" : toil.pct > 20 ? "warn" : "good"} />
              <Out label="Verdict" value={toil.verdict.split(":")[0] ?? toil.verdict} tone={toil.pct > 50 ? "bad" : undefined} />
            </div>
            <table className="mt-4 w-full text-left text-xs">
              <thead><tr className="border-b border-[color:var(--color-line)] text-[color:var(--color-inksub)]">
                <th className="py-1.5 pr-2 font-semibold">Typical toil source</th><th className="py-1.5 pr-2 font-semibold">hrs/wk</th><th className="py-1.5 font-semibold">Automatable</th>
              </tr></thead>
              <tbody>
                {TOIL_SOURCES.map((t) => (
                  <tr key={t.activity} className="border-b border-[color:var(--color-line)]/60">
                    <td className="py-1.5 pr-2">{t.activity}</td>
                    <td className="py-1.5 pr-2 font-[family-name:var(--font-num)]">{t.hoursPerWeek}</td>
                    <td className="py-1.5"><Badge tone={t.automatable === "now" ? "teal" : t.automatable === "later" ? "muted" : "orange"}>{t.automatable}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Lab>
        </div>
      </section>

      {/* ---------- postmortem builder ---------- */}
      <section id="postmortem" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="The craft" title="Blameless postmortem builder"
          sub="Write it in 48 hours, from the scribe log. Every section asks for a system property, not a person. Export as markdown and keep the action items dated — an action item without a date is a wish." />
        <div ref={fileRef} className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            <div className="flex flex-wrap gap-3">
              <label className="flex-1 basis-56 text-xs font-semibold text-[color:var(--color-ink)]">
                Incident title
                <input aria-label="Incident title" value={pmTitle} onChange={(e) => setPmTitle(e.target.value)} placeholder="e.g. Checkout 5xx spike after policy push"
                  className="mt-1 w-full rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-2 text-sm font-normal text-[color:var(--color-ink)]" />
              </label>
              <label className="basis-32 text-xs font-semibold text-[color:var(--color-ink)]">
                Severity
                <select aria-label="Severity" value={pmSev} onChange={(e) => setPmSev(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-2 text-sm font-normal text-[color:var(--color-ink)]">
                  {SEVERITY_MATRIX.map((s) => <option key={s.sev} value={s.sev}>{s.sev}</option>)}
                </select>
              </label>
            </div>
            {POSTMORTEM_SECTIONS.map((s) => (
              <Card key={s.id}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-heading)] text-sm font-bold text-[color:var(--color-teal-deep)]">{s.title}</h3>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[color:var(--color-inksub)]">{s.id}</span>
                </div>
                <p className="mb-2 text-xs leading-relaxed text-[color:var(--color-inksub)]">{s.prompt}</p>
                <textarea aria-label={`Postmortem section: ${s.title}`} value={pmBody[s.id] ?? ""} onChange={(e) => setPmBody((b) => ({ ...b, [s.id]: e.target.value }))}
                  rows={3}
                  placeholder={s.example}
                  className="w-full rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/40 px-3 py-2 font-[family-name:var(--font-num)] text-xs leading-relaxed text-[color:var(--color-ink)]" />
              </Card>
            ))}
          </div>
          <div className="space-y-3">
            <Card className="sticky top-24">
              <h3 className="mb-2 flex items-center gap-2 font-[family-name:var(--font-heading)] text-sm font-bold text-[color:var(--color-teal-deep)]"><FileText size={15} aria-hidden="true" /> Export</h3>
              <div className="flex flex-col gap-2">
                <Button size="sm" onClick={savePm}><Download size={14} aria-hidden="true" /> Save draft (local)</Button>
                <Button size="sm" variant="outline" onClick={() => download(`postmortem-${(pmTitle || "draft").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}.md`, pmMarkdown())}>
                  <Download size={14} aria-hidden="true" /> Download markdown
                </Button>
                <Button size="sm" variant="outline" onClick={copyPm}>{pmCopied ? "Copied!" : "Copy markdown"}</Button>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-[color:var(--color-inksub)]">
                Blameless checklist: facts from the scribe log · contributing factors plural · luck separated from good ·
                every action item owned &amp; dated.
              </p>
              {store.postmortems.length > 0 && (
                <div className="mt-3 border-t border-[color:var(--color-line)] pt-3">
                  <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-inksub)]">Saved drafts (this browser)</div>
                  <ul className="space-y-1 text-xs">
                    {store.postmortems.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-2">
                        <span className="truncate text-[color:var(--color-ink)]">{p.sev} · {p.title}</span>
                        <button type="button" onClick={() => download(`postmortem-${p.id}.md`, [
                          `# Postmortem — ${p.title}`, "", `**Severity:** ${p.sev} · **Saved:** ${p.at.slice(0, 10)}`, "",
                          ...POSTMORTEM_SECTIONS.map((s) => `## ${s.title}\n\n${p.sections[s.id] || "_(to be filled)_"}\n`),
                        ].join("\n"))} className="shrink-0 rounded-lg border border-[color:var(--color-line)] px-2 py-0.5 text-[10px] font-semibold text-[color:var(--color-teal-deep)] hover:bg-[color:var(--color-surface2)]">
                          export
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => setStore((s) => { const next = { ...s, postmortems: [] }; saveStore(next); return next; })}
                    className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[color:var(--color-inksub)] hover:text-[color:var(--color-orange-deep)]">
                    <RotateCcw size={11} aria-hidden="true" /> clear drafts
                  </button>
                </div>
              )}
            </Card>
          </div>
        </div>
      </section>

      {/* ---------- readiness checklist ---------- */}
      <section id="checklist" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Export" title="Production-readiness checklist"
          sub="26 checks across seven sections. A 'no' is not a failure — it is an agenda item with an owner." />
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-bold text-[color:var(--color-teal-deep)]">{store.checklist.length} of {OPS_CHECKLIST.length} checked</span>
            <Button size="sm" variant="outline" onClick={() => download("production-readiness.md", [
              "# Production readiness review", "", ...OPS_CHECKLIST.map((c) => `- [${store.checklist.includes(c.item) ? "x" : " "}] (${c.section}) ${c.item}`),
            ].join("\n"))}><Download size={14} aria-hidden="true" /> Export markdown</Button>
          </div>
          <Progress value={checkPct} className="mb-4" />
          <div className="grid gap-4 md:grid-cols-2">
            {[...new Set(OPS_CHECKLIST.map((c) => c.section))].map((section) => (
              <div key={section}>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[color:var(--color-inksub)]">{section}</div>
                <div className="space-y-1">
                  {OPS_CHECKLIST.filter((c) => c.section === section).map((c, i) => {
                    const checked = store.checklist.includes(c.item);
                    return (
                      <label key={c.item} htmlFor={`chk-${section.replace(/[^a-z0-9]+/gi, "-")}-${i}`} className="flex cursor-pointer items-start gap-2 rounded-lg p-1.5 text-xs hover:bg-[color:var(--color-surface2)]">
                        <input id={`chk-${section.replace(/[^a-z0-9]+/gi, "-")}-${i}`} type="checkbox" checked={checked} aria-label={`Readiness check: ${c.item}`}
                          onChange={() => toggleList("checklist", c.item)} className="mt-0.5 accent-[color:var(--color-teal)]" />
                        <span className={cn(checked ? "text-[color:var(--color-inksub)] line-through" : "text-[color:var(--color-ink)]")}>{c.item}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* ---------- glossary note + sources ---------- */}
      <section id="sources" className="scroll-mt-28 space-y-4">
        <SectionTitle kicker="Reading" title="Sources & further study" sub="Every incident above links its published source. The SRE books are the canonical treatment of budgets, burn alerts and toil; FinOps for the cost wing." />
        <div className="grid gap-3 md:grid-cols-2">
          {Object.entries(OPS_SOURCES).map(([k, [label, url]]) => (
            <a key={k} href={url} target="_blank" rel="noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-4 py-3 text-sm font-semibold text-[color:var(--color-teal-deep)] hover:bg-[color:var(--color-surface2)]">
              <span>{label}</span>
              <ExternalLink size={14} aria-hidden="true" className="shrink-0 text-[color:var(--color-inksub)]" />
            </a>
          ))}
        </div>
        <Card>
          <h3 className="mb-2 font-[family-name:var(--font-heading)] text-sm font-bold text-[color:var(--color-teal-deep)]">Vocabulary: {OPS_GLOSSARY_EXTRA.length} Field Ops terms joined the glossary</h3>
          <p className="text-xs leading-relaxed text-[color:var(--color-inksub)]">
            SLO, SLI, SLA, error budget, burn rate, golden signals, incident commander, blameless postmortem, runbook, toil,
            game day, load shedding, adaptive concurrency, headroom, Little's Law, Erlang C, blast radius, canary analysis,
            progressive delivery, feature flag, change data capture, dual-write hazard, cutover gate, tombstone, unit economics,
            showback, RTO/RPO, MTTD/MTTR — all merged into the{" "}
            <Link to="/glossary" className="underline">glossary</Link> with flashcard study mode.
          </p>
        </Card>
      </section>
    </div>
  );
}
