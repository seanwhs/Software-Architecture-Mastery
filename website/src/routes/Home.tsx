import { ArrowRight, BookOpen, Bot, Brain, Bug, Calculator, Code2, FilePen, Gamepad2, Gauge, LineChart, MessageSquare, Printer, Presentation, Scale, Shapes, ShieldAlert, Siren, Spline, Swords, Network } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Badge, Card, CardTeal, Progress, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { moduleProgress, loadTracker, type TrackerState } from "../lib/tracker";
import { withBase } from "../lib/utils";

const MODULES = [
  { id: "M1", title: "Architectural Foundations", focus: "Principles, quality attributes, coupling & cohesion", prereqs: [] as string[] },
  { id: "M2", title: "Frontend Architecture", focus: "Composition, state tiers, boundaries", prereqs: ["M1"] },
  { id: "M3", title: "Hexagonal & Domain-Driven", focus: "Ports, aggregates, use cases, error strategy", prereqs: ["M1"] },
  { id: "M4", title: "System Design Essentials", focus: "Scaling, caching, queues, consistency", prereqs: ["M3"] },
  { id: "M5", title: "Governance", focus: "ADRs, fitness functions, drift, strangler", prereqs: ["M2", "M3"] },
  { id: "M6", title: "Capstone: TaskFlow", focus: "Build, embed, defend — the reference app", prereqs: ["M1", "M2", "M3", "M4", "M5"] },
];

const QUICK_LINKS = [
  { to: "/ai-age", icon: Bot, title: "The Age of AI wing", desc: "Why architecture matters more when code is free: accountability loop, autonomy ladder, injection lab, sourced case studies" },
  { to: "/ops", icon: Siren, title: "The Field Ops wing", desc: "Architecture in production: 12 sourced incidents, SLO & capacity labs, cost architecture, the postmortem builder" },
  { to: "/books", icon: BookOpen, title: "Read the book", desc: "14 chapters + 3 appendices + 14 field notes, searchable, with rigor toggles" },
  { to: "/tutorials", icon: Code2, title: "Build TaskFlow", desc: "Parts 00–06 verified against the shipped app, plus extension Parts 07–10" },
  { to: "/architecture", icon: Network, title: "Architecture field guide", desc: "90 topics from SOLID to incident command, with code in four languages" },
  { to: "/simulations", icon: Spline, title: "Watch systems move", desc: "6 live simulators: hash rings, circuit breakers, LRU, CAP, backpressure, token buckets" },
  { to: "/patterns", icon: Shapes, title: "Map the patterns", desc: "80 patterns incl. AI-era and production/ops — with when-to/when-not-to and cross-linked neighborhoods" },
  { to: "/antipatterns", icon: Bug, title: "Name the rot", desc: "44 antipatterns incl. vibe architecting and the cause-alert flood — symptoms, causes, remedies" },
  { to: "/lab", icon: Presentation, title: "Run the live app", desc: "TaskFlow embedded in client-side sandbox mode" },
  { to: "/game", icon: Gamepad2, title: "Play StackTown", desc: "3D capacity-planning simulator with SLO scoring" },
  { to: "/quiz", icon: Brain, title: "Enter the quiz arena", desc: "220 questions incl. AI-era systems and ops reliability — timed, streaked, explained" },
  { to: "/playground", icon: Calculator, title: "Run the numbers", desc: "Availability, queueing, cache AMAT, sharding, rate limits, error budgets and unit economics" },
  { to: "/katas", icon: Swords, title: "Tackle a kata", desc: "14 realistic scenarios incl. the incident-command tabletop — timebox timer and rubric self-scoring" },
  { to: "/interview", icon: MessageSquare, title: "Drill system design", desc: "9 interview prompts incl. the SLO design and region-exit drills — phase checklists and estimation anchors" },
  { to: "/cases", icon: ShieldAlert, title: "Diagnose outages", desc: "18 case studies — form your own analysis before the reveal" },
  { to: "/decisions", icon: Scale, title: "Walk a decision", desc: "Twelve interactive trees: data store, deploy strategy, SLO targets, migration approach, on-call design" },
  { to: "/quality", icon: Gauge, title: "Master the -ilities", desc: "16 quality attributes with tactics, signals and the tension web" },
  { to: "/adr", icon: FilePen, title: "Write an ADR", desc: "Nygard-format decision records, saved locally, exportable to your repo" },
  { to: "/glossary", icon: BookOpen, title: "Study the glossary", desc: "250+ terms incl. burn rate and cutover gates — with leitner flashcards" },
  { to: "/cheatsheets", icon: Printer, title: "Grab a cheat sheet", desc: "29 printable quick references incl. incident comms and the strangler checklist" },
  { to: "/tracker", icon: LineChart, title: "Track mastery", desc: "Quizzes, labs, exports — all local, nothing leaves your browser" },
];

const STATS = [
  { n: "14+3", label: "book chapters + appendices" },
  { n: "90", label: "field-guide topics" },
  { n: "11", label: "tutorial parts" },
  { n: "220", label: "quiz questions" },
  { n: "253", label: "glossary terms" },
  { n: "80", label: "patterns mapped" },
  { n: "18", label: "case studies" },
  { n: "21", label: "interactive tools" },
];

export default function Home() {
  const [tracker, setTracker] = useState<TrackerState | null>(null);
  useEffect(() => {
    const t = loadTracker(window.localStorage);
    setTracker(t);
    const onChange = () => setTracker(loadTracker(window.localStorage));
    window.addEventListener("tracker-changed", onChange);
    return () => window.removeEventListener("tracker-changed", onChange);
  }, []);

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)]">
        <div className="grid md:grid-cols-2">
          <div className="p-7 sm:p-10">
            <div className="kicker mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[color:var(--color-orange)]">Draft Edition · Free &amp; Open Source</div>
            <h1 className="font-[family-name:var(--font-heading)] text-3xl font-bold leading-tight text-[color:var(--color-teal-deep)] sm:text-4xl">
              Architecting Resilient Software
            </h1>
            <p className="mt-1 text-lg text-[color:var(--color-inksub)]">From Principles to Production</p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[color:var(--color-inksub)]">
              A complete course for working developers: six modules from SOLID to system design and governance,
              taught through one runnable hexagonal TypeScript application — with a workbook of graded labs,
              a 3D simulator, six live systems sims, a pattern atlas, architecture katas, an interview trainer,
              an ADR workshop, a quiz arena, outage case studies, a 90-topic architecture field guide, the
              <strong> Age of AI wing</strong> — the accountability loop, the agent-autonomy ladder, a prompt-injection
              lab and sourced case studies for the era when AI writes the code — and the <strong>Field Ops wing</strong>:
              incident command, SLOs and error budgets, capacity and cost architecture, migration execution and the
              blameless postmortem, anchored by twelve sourced real-world incidents.
              Everything ships in this repository and runs offline.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/books/ch01">Start reading <ArrowRight size={16} aria-hidden="true" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/lab">Open the live app</Link>
              </Button>
            </div>
          </div>
          <div className="relative min-h-56 border-t border-[color:var(--color-line)] md:border-l md:border-t-0">
            <img
              src={withBase("art/cartoons/hero-portal.png")}
              alt="Isometric illustration of a miniature infrastructure city: server racks, a cache tower, a queue conveyor and a gateway arch connected by teal paths"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-4 text-center">
              <div className="font-[family-name:var(--font-num)] text-2xl font-bold text-[color:var(--color-teal-deep)]">{s.n}</div>
              <div className="mt-1 text-[11px] leading-4 text-[color:var(--color-inksub)]">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle kicker="Your progress" title="Six modules, tracked locally" sub="Progress is computed from pages you visit, labs you tick and quizzes you pass — stored only in this browser, exportable any time." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const p = tracker ? moduleProgress(tracker, m.id) : { percent: 0, visited: 0, total: 1 };
            return (
              <Card key={m.id} className={m.id === "M6" ? "border-l-4 border-l-[color:var(--color-orange)]" : "border-l-4 border-l-[color:var(--color-teal)]"}>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Badge tone={m.id === "M6" ? "orange" : "teal"}>{m.id}</Badge>
                  <span className="font-[family-name:var(--font-num)] text-xs text-[color:var(--color-inksub)]">{p.percent}%</span>
                </div>
                <h3 className="font-semibold text-[color:var(--color-ink)]">{m.title}</h3>
                <p className="mt-1 min-h-10 text-xs leading-relaxed text-[color:var(--color-inksub)]">{m.focus}</p>
                <Progress value={p.percent} className="mt-3" />
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {m.prereqs.length === 0
                    ? <Badge tone="muted">no prerequisites</Badge>
                    : m.prereqs.map((pre) => <Badge key={pre} tone="orange">prereq {pre}</Badge>)}
                </div>
              </Card>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-[color:var(--color-inksub)]">
          Prerequisite chips are machine-readable per module and rendered as non-blocking warnings — start anywhere, the course still works.
        </p>
      </section>

      <section>
        <SectionTitle kicker="The portal" title="Everything is interactive" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map(({ to, icon: Icon, title, desc }) => (
            <Link key={to} to={to} className="group">
              <CardTeal className="h-full transition-shadow group-hover:shadow-md">
                <Icon size={20} className="text-[color:var(--color-teal)]" aria-hidden="true" />
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-inksub)]">{desc}</p>
              </CardTeal>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-teal-soft)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)]">Press <kbd className="rounded border border-[color:var(--color-line)] bg-white px-1.5 font-[family-name:var(--font-num)] text-sm">⌘K</kbd> anywhere</h2>
          <span className="text-xs text-[color:var(--color-inksub)]">Global search across every book, tutorial, glossary term, case study and cheat sheet — built into the portal.</span>
        </div>
      </section>

      <section className="rounded-2xl border border-[color:var(--color-line)] bg-[color:var(--color-surface)] p-6 sm:p-8">
        <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)]">About the author</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[color:var(--color-ink)]">
          Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based
          in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing
          secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries,
          he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
        </p>
        <Button asChild variant="outline" className="mt-4"><Link to="/about">Course credits &amp; source materials</Link></Button>
      </section>
    </div>
  );
}
