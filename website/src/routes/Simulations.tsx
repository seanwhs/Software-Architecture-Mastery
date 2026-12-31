import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Atom, CircuitBoard, Gauge, GitBranch, Pause, Play, Plus, RotateCcw, Share2, Timer, Waves,
} from "lucide-react";
import { Card, SectionTitle, Badge } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";

/** Shared bits ------------------------------------------------------------ */

function SimShell({ id, title, icon: Icon, blurb, children, footer }: {
  id: string; title: string; icon: typeof Gauge; blurb: string; children: React.ReactNode; footer: string;
}) {
  return (
    <Card className="scroll-mt-24" id={id}>
      <div className="mb-4 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]"><Icon size={19} aria-hidden="true" /></span>
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">{title}</h2>
          <p className="mt-0.5 text-xs leading-5 text-[color:var(--color-inksub)]">{blurb}</p>
        </div>
      </div>
      {children}
      <p className="mt-4 border-t border-[color:var(--color-line)] pt-3 text-[11px] leading-5 text-[color:var(--color-inksub)]">{footer}</p>
    </Card>
  );
}

function Slider({ id, label, value, onChange, min, max, step = 1, suffix }: {
  id: string; label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 flex items-center justify-between text-xs font-semibold text-[color:var(--color-inksub)]">
        <span>{label}</span>
        <span className="font-[family-name:var(--font-num)] text-[color:var(--color-teal-deep)]">{value}{suffix}</span>
      </label>
      <input id={id} aria-label={`${label}: ${value}${suffix ?? ""}`} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[color:var(--color-teal)]" />
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" | "bad" }) {
  return (
    <div className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] px-3 py-2">
      <div className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">{label}</div>
      <div className={cn("font-[family-name:var(--font-num)] text-lg font-bold",
        tone === "good" && "text-[color:var(--color-teal-deep)]",
        tone === "warn" && "text-[color:var(--color-orange-deep)]",
        tone === "bad" && "text-red-700",
        !tone && "text-[color:var(--color-ink)]")}>{value}</div>
    </div>
  );
}

const stableHash = (s: string): number => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 3600;
};

/** 1. Consistent hashing ring -------------------------------------------- */

const RING_KEYS = Array.from({ length: 24 }, (_, i) => `key-${i + 1}`);
const NODE_NAMES = ["node-1", "node-2", "node-3", "node-4", "node-5", "node-6"];
const VNODES = 24;

function assignRing(nodes: string[]): Record<string, string> {
  const points: Array<{ angle: number; node: string }> = [];
  for (const n of nodes) {
    for (let v = 0; v < VNODES; v++) points.push({ angle: stableHash(`${n}#vn${v}`), node: n });
  }
  points.sort((a, b) => a.angle - b.angle);
  const out: Record<string, string> = {};
  for (const k of RING_KEYS) {
    const ka = stableHash(k);
    const hit = points.find((p) => p.angle >= ka) ?? points[0];
    if (hit) out[k] = hit.node;
  }
  return out;
}

function nextNodeName(nodes: string[]): string {
  return NODE_NAMES.find((n) => !nodes.includes(n)) ?? `node-${nodes.length + 1}`;
}

function HashRingSim() {
  const [nodes, setNodes] = useState<string[]>(["node-1", "node-2", "node-3"]);
  const [diff, setDiff] = useState<{ moved: number; sample: string[]; event: string }>({ moved: 0, sample: [], event: "initial state" });
  const prevRef = useRef<Record<string, string>>(assignRing(["node-1", "node-2", "node-3"]));

  const apply = (next: string[], event: string) => {
    const before = prevRef.current;
    const after = assignRing(next);
    const moved = RING_KEYS.filter((k) => before[k] !== after[k]);
    setNodes(next);
    setDiff({ moved: moved.length, sample: moved.slice(0, 4), event });
    prevRef.current = after;
  };

  const assignment = prevRef.current;
  const byNode = useMemo(() => {
    const m: Record<string, number> = {};
    for (const n of nodes) m[n] = 0;
    for (const k of RING_KEYS) m[assignment[k] ?? "?"] = (m[assignment[k] ?? "?"] ?? 0) + 1;
    return m;
  }, [nodes, assignment]);

  return (
    <SimShell id="hash-ring" title="Consistent hashing ring" icon={Share2}
      blurb="Add and remove nodes and watch how few keys actually move — the property that makes horizontal scaling boring."
      footer="With naive modulo hashing, changing the node count remaps nearly every key. Consistent hashing with virtual nodes moves only ~1/n of them — the difference between a migration project and a Tuesday.">
      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="relative mx-auto h-[280px] w-[280px]">
          <svg viewBox="0 0 280 280" className="h-full w-full" aria-label="Consistent hashing ring visualization">
            <circle cx="140" cy="140" r="104" fill="none" stroke="var(--color-line)" strokeWidth="2" />
            {RING_KEYS.map((k) => {
              const a = (stableHash(k) / 3600) * Math.PI * 2;
              const x = 140 + 104 * Math.cos(a); const y = 140 + 104 * Math.sin(a);
              const owner = assignment[k];
              const idx = nodes.indexOf(owner ?? "");
              return <circle key={k} cx={x} cy={y} r="5" fill={idx >= 0 ? `hsl(${160 + idx * 34} 55% 42%)` : "#999"} />;
            })}
            {nodes.map((n, i) => {
              const a = (stableHash(`${n}#vn0`) / 3600) * Math.PI * 2;
              const x = 140 + 104 * Math.cos(a); const y = 140 + 104 * Math.sin(a);
              const lx = 140 + 128 * Math.cos(a); const ly = 140 + 128 * Math.sin(a) + 4;
              return (
                <g key={n}>
                  <circle cx={x} cy={y} r="12" fill={`hsl(${160 + i * 34} 55% 42%)`} stroke="white" strokeWidth="2" />
                  <text x={lx} y={ly} textAnchor="middle" fontSize="10" fill="var(--color-inksub)">{n}</text>
                </g>
              );
            })}
          </svg>
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <div className="rounded-2xl bg-[color:var(--color-surface)]/90 px-4 py-2 text-center">
              <div className="font-[family-name:var(--font-num)] text-2xl font-bold text-[color:var(--color-teal-deep)]">{nodes.length}</div>
              <div className="text-[10px] uppercase tracking-wider text-[color:var(--color-inksub)]">nodes</div>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => apply([...nodes, nextNodeName(nodes)], `added ${nextNodeName(nodes)}`)} disabled={nodes.length >= 6}>
              <Plus size={14} aria-hidden="true" /> Add node
            </Button>
            <Button size="sm" variant="outline" onClick={() => apply(nodes.slice(0, -1), `removed ${nodes[nodes.length - 1]}`)} disabled={nodes.length <= 1}>
              Remove node
            </Button>
            <Button size="sm" variant="outline" onClick={() => { prevRef.current = assignRing(["node-1", "node-2", "node-3"]); setNodes(["node-1", "node-2", "node-3"]); setDiff({ moved: 0, sample: [], event: "reset" }); }}>
              <RotateCcw size={14} aria-hidden="true" /> Reset
            </Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Stat label="Keys moved" value={String(diff.moved)} tone={diff.moved <= 24 / nodes.length + 3 ? "good" : "warn"} />
            <Stat label="Keys total" value={String(RING_KEYS.length)} />
            <Stat label="Expected (~1/n)" value={`${Math.round(RING_KEYS.length / nodes.length)}`} />
          </div>
          <p className="text-xs text-[color:var(--color-inksub)]">Last event: <strong>{diff.event}</strong>{diff.sample.length > 0 && <> — moved: {diff.sample.join(", ")}{diff.moved > 4 ? "…" : ""}</>}</p>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(byNode).map(([n, c]) => (
              <Badge key={n} tone="teal">{n}: {c} keys</Badge>
            ))}
          </div>
        </div>
      </div>
    </SimShell>
  );
}

/** 2. Circuit breaker FSM -------------------------------------------------- */

type BreakerState = "closed" | "open" | "half-open";

function BreakerSim() {
  const [state, setState] = useState<BreakerState>("closed");
  const [results, setResults] = useState<Array<{ ok: boolean; state: BreakerState }>>([]);
  const [failures, setFailures] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const record = (ok: boolean) => {
    const entry = { ok, state };
    const nextResults = [...results, entry].slice(-10);
    setResults(nextResults);
    if (state === "closed") {
      const window = nextResults.filter((r) => r.state === "closed");
      const recentFails = window.slice(-5).filter((r) => !r.ok).length;
      if (ok) setFailures(Math.max(0, failures - 1)); else setFailures(recentFails);
      if (recentFails >= 3) {
        setState("open");
        setLog((l) => ["Breaker OPEN — failure threshold reached, calls now fail fast", ...l].slice(0, 6));
      }
    } else if (state === "half-open") {
      if (ok) {
        setState("closed"); setFailures(0);
        setLog((l) => ["Probe succeeded — breaker CLOSED, traffic restored", ...l].slice(0, 6));
      } else {
        setState("open");
        setLog((l) => ["Probe failed — back OPEN", ...l].slice(0, 6));
      }
    }
    // open state: all calls fail fast (buttons disabled)
  };

  const cooldown = () => {
    setState("half-open");
    setLog((l) => ["Cooldown elapsed — HALF-OPEN: next call is a probe", ...l].slice(0, 6));
  };

  const recent = results.slice(-10);
  const failRate = recent.length ? Math.round((recent.filter((r) => !r.ok).length / recent.length) * 100) : 0;

  return (
    <SimShell id="breaker" title="Circuit breaker state machine" icon={CircuitBoard}
      blurb="Inject successes and failures; watch CLOSED → OPEN → HALF-OPEN transition and recover without cascading."
      footer="The breaker converts cascading failure into fast, honest failure. Open states should page someone — a breaker that silently recovers forever is hiding a chronic fault.">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <div className={cn("rounded-2xl border-2 p-5 text-center transition-colors",
          state === "closed" && "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]",
          state === "open" && "border-red-400 bg-red-50",
          state === "half-open" && "border-[color:var(--color-orange)] bg-[color:var(--color-orange-soft)]")}>
          <div className="font-[family-name:var(--font-num)] text-3xl font-bold uppercase tracking-wider"
            style={{ color: state === "open" ? "#b91c1c" : state === "half-open" ? "var(--color-orange-deep)" : "var(--color-teal-deep)" }}>
            {state}
          </div>
          <p className="mt-1 text-xs text-[color:var(--color-inksub)]">
            {state === "closed" && "Traffic flows. Failures counted in a sliding window (threshold: 3 of last 5)."}
            {state === "open" && "Failing fast — no calls reach the dependency. Cooldown simulated below."}
            {state === "half-open" && "One probe call decides: success closes, failure re-opens."}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Button size="sm" onClick={() => record(true)} disabled={state === "open"}><Play size={14} aria-hidden="true" /> Inject success</Button>
          <Button size="sm" variant="outline" onClick={() => record(false)} disabled={state === "open"}>Inject failure</Button>
          <Button size="sm" variant="outline" onClick={cooldown} disabled={state !== "open"}><Timer size={14} aria-hidden="true" /> Cooldown elapsed</Button>
          <Button size="sm" variant="outline" onClick={() => { setState("closed"); setFailures(0); setResults([]); setLog([]); }}><RotateCcw size={14} aria-hidden="true" /> Reset</Button>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Stat label="Failure rate (last 10)" value={`${failRate}%`} tone={failRate >= 50 ? "bad" : failRate >= 20 ? "warn" : "good"} />
        <Stat label="Consecutive failures" value={String(failures)} tone={failures >= 3 ? "bad" : "good"} />
        <Stat label="Calls seen" value={String(results.length)} />
      </div>
      <div className="mt-3 flex gap-1" aria-label="Last ten call results">
        {recent.map((r, i) => (
          <span key={i} className={cn("h-3 w-3 rounded-full", r.ok ? "bg-[color:var(--color-teal)]" : "bg-red-500")}
            title={`${r.ok ? "success" : "failure"} while ${r.state}`} />
        ))}
        {recent.length === 0 && <span className="text-xs text-[color:var(--color-inksub)]">No calls yet — inject some.</span>}
      </div>
      {log.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-[color:var(--color-inksub)]">
          {log.map((l, i) => <li key={i} className="flex gap-2"><Activity size={12} className="mt-0.5 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />{l}</li>)}
        </ul>
      )}
    </SimShell>
  );
}

/** 3. Cache (LRU) simulator ------------------------------------------------ */

function buildWorkload(seed: number): number[] {
  // Zipf-ish popularity over 30 distinct pages: a few hot, a long cold tail.
  const pages: number[] = [];
  let s = seed;
  const rand = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 80; i++) {
    const r = rand();
    const page = r < 0.55 ? Math.floor(rand() * 3) : r < 0.85 ? 3 + Math.floor(rand() * 7) : 10 + Math.floor(rand() * 20);
    pages.push(Math.min(page, 29));
  }
  return pages;
}

function CacheSim() {
  const [capacity, setCapacity] = useState(5);
  const [seed, setSeed] = useState(42);
  const [pos, setPos] = useState(0);
  const [hits, setHits] = useState(0);
  const [contents, setContents] = useState<number[]>([]); // front = most recent
  const [playing, setPlaying] = useState(false);
  const lastWasHit = useRef(false);
  const workload = useMemo(() => buildWorkload(seed), [seed]);
  const done = pos >= workload.length;

  const reset = () => { setPos(0); setHits(0); setContents([]); lastWasHit.current = false; setPlaying(false); };
  useEffect(() => { reset(); }, [capacity, seed]);

  const step = () => {
    if (pos >= workload.length) return;
    const page = workload[pos]!;
    const idx = contents.indexOf(page);
    if (idx >= 0) {
      setHits((h) => h + 1);
      lastWasHit.current = true;
      setContents([page, ...contents.filter((p) => p !== page)]);
    } else {
      lastWasHit.current = false;
      setContents([page, ...contents].slice(0, capacity));
    }
    setPos((p) => p + 1);
  };

  useEffect(() => {
    if (!playing || done) return;
    const t = setInterval(() => setPos((p) => {
      if (p >= workload.length) return p;
      const page = workload[p]!;
      setContents((c) => {
        const idx = c.indexOf(page);
        if (idx >= 0) { setHits((h) => h + 1); lastWasHit.current = true; return [page, ...c.filter((x) => x !== page)]; }
        lastWasHit.current = false;
        return [page, ...c].slice(0, capacity);
      });
      return p + 1;
    }), 120);
    return () => clearInterval(t);
  }, [playing, done, workload, capacity]);

  const hitRate = pos > 0 ? Math.round((hits / pos) * 100) : 0;
  const last = pos > 0 ? workload[pos - 1] ?? null : null;

  return (
    <SimShell id="cache" title="LRU cache under a Zipf workload" icon={Atom}
      blurb="Step or play through 80 accesses against a realistic popularity curve; watch the hit ratio respond to capacity."
      footer="Zipf popularity (a few pages hot, a long tail) is why small caches punch so far above their size — and why hit ratio is meaningless without a workload distribution behind it.">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="cache-cap" label="Cache capacity" value={capacity} onChange={setCapacity} min={2} max={12} suffix=" pages" />
        <Slider id="cache-seed" label="Workload seed" value={seed} onChange={setSeed} min={1} max={99} />
        <div className="flex items-end gap-2">
          <Button size="sm" onClick={step} disabled={done}>{pos}/{workload.length} — step</Button>
          <Button size="sm" variant="outline" onClick={() => setPlaying((v) => !v)} disabled={done}>
            {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />} play
          </Button>
          <Button size="sm" variant="outline" onClick={reset} aria-label="Reset cache simulation"><RotateCcw size={14} aria-hidden="true" /></Button>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat label="Hit ratio" value={`${hitRate}%`} tone={hitRate >= 70 ? "good" : hitRate >= 45 ? "warn" : "bad"} />
        <Stat label="Hits / misses" value={`${hits} / ${pos - hits}`} />
        <Stat label="Resident" value={`${contents.length}/${capacity}`} />
      </div>
      <div className="mt-4 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] p-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Cache contents (LRU → MRU)</div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {contents.map((p, i) => (
            <span key={p} className={cn("rounded-lg px-2 py-1 text-xs font-[family-name:var(--font-num)]",
              i === contents.length - 1 ? "bg-[color:var(--color-teal)] text-white" : "bg-white text-[color:var(--color-ink)] border border-[color:var(--color-line)]")}>
              page {p + 1}
            </span>
          ))}
          {contents.length === 0 && <span className="text-xs text-[color:var(--color-inksub)]">empty</span>}
        </div>
      </div>
      {last !== null && (
        <p className="mt-2 text-xs text-[color:var(--color-inksub)]">
          Last access: <strong>page {last + 1}</strong> → {lastWasHit.current ? <Badge tone="teal">HIT</Badge> : <Badge tone="orange">MISS (fetched from origin)</Badge>}
        </p>
      )}
      <div className="mt-3 flex h-8 items-end gap-[2px]" aria-hidden="true">
        {workload.slice(0, pos).map((p, i) => (
          <span key={i} className={cn("w-full min-w-[3px] flex-1 rounded-sm", p < 3 ? "bg-[color:var(--color-teal)]" : p < 10 ? "bg-[color:var(--color-teal)]/50" : "bg-[color:var(--color-line)]")}
            style={{ height: `${30 - Math.min(p, 12)}%` }} />
        ))}
      </div>
      <p className="mt-1 text-[10px] text-[color:var(--color-inksub)]">Access history: dark = cold tail, teal = hot pages.</p>
    </SimShell>
  );
}

/** 4. CAP explorer ---------------------------------------------------------- */

function CapSim() {
  const [strategy, setStrategy] = useState<"AP" | "CP">("AP");
  const [partition, setPartition] = useState(false);
  const [events, setEvents] = useState<string[]>([]);

  const nodes = ["Region A (leader)", "Region B", "Region C"];
  const say = (s: string) => setEvents((e) => [s, ...e].slice(0, 5));

  const write = (node: number) => {
    const name = nodes[node]!.replace(" (leader)", "");
    if (partition && node === 0) {
      if (strategy === "CP") say("Write to A: REJECTED (CP — cannot reach quorum {B,C}) → user sees 503, data stays consistent");
      else say("Write to A: ACCEPTED (AP — local commit) → A now diverges from {B,C} until healing");
    } else if (partition) {
      say(`Write to ${name}: ACCEPTED (quorum {B,C} reachable)`);
    } else {
      say(`Write to ${name}: ACCEPTED → replicated to all replicas`);
    }
  };

  return (
    <SimShell id="cap" title="CAP explorer: one partition, two philosophies" icon={GitBranch}
      blurb="Cut the network between the leader and two replicas, then write from each side — and watch consistency or availability win."
      footer="CAP is per data type, not per product: pick CP for balances and invariants, AP for feeds and catalogs — and design the healing story for the divergence you chose.">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-[color:var(--color-line)] p-1" role="group" aria-label="Choose strategy">
          {(["AP", "CP"] as const).map((s) => (
            <button key={s} onClick={() => setStrategy(s)}
              className={cn("rounded-lg px-4 py-1.5 text-sm font-semibold", strategy === s ? "bg-[color:var(--color-teal)] text-white" : "text-[color:var(--color-inksub)]")}>
              {s === "AP" ? "AP — availability first" : "CP — consistency first"}
            </button>
          ))}
        </div>
        <Button size="sm" variant={partition ? "default" : "outline"} onClick={() => { setPartition((p) => !p); setEvents([]); }}>
          <Waves size={14} aria-hidden="true" /> {partition ? "Heal partition" : "Cut A ↔ {B,C} link"}
        </Button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {nodes.map((n, i) => (
          <div key={n} className={cn("rounded-2xl border p-4", partition && i === 0 ? "border-red-400 bg-red-50" : "border-[color:var(--color-line)] bg-white")}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">{n}</span>
              {partition && i === 0 && <Badge tone="orange">partitioned</Badge>}
            </div>
            <Button size="sm" className="mt-3 w-full" variant="outline" onClick={() => write(i)} aria-label={`Write to ${n}`}>Write here</Button>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] p-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Event log</div>
        <ul className="mt-2 space-y-1 font-[family-name:var(--font-num)] text-xs">
          {events.length === 0 && <li className="text-[color:var(--color-inksub)]">Cut the link, then write from each side.</li>}
          {events.map((e, i) => <li key={i} className={e.includes("REJECTED") ? "text-red-700" : e.includes("diverges") ? "text-[color:var(--color-orange-deep)]" : "text-[color:var(--color-ink)]"}>{e}</li>)}
        </ul>
      </div>
    </SimShell>
  );
}

/** 5. Bounded queue / backpressure ----------------------------------------- */

function QueueSim() {
  const [arrival, setArrival] = useState(110);
  const [service, setService] = useState(120);
  const [capacity, setCapacity] = useState(50);

  const sim = useMemo(() => {
    const perTick = service; // items processed per tick across the fleet
    let depth = 0, rejected = 0, processed = 0, maxDepth = 0;
    const depths: number[] = [];
    for (let t = 0; t < 160; t++) {
      depth += arrival;
      processed += Math.min(perTick, depth);
      depth -= Math.min(perTick, depth);
      const overflow = Math.max(0, depth - capacity);
      if (overflow > 0) { depth = capacity; rejected += overflow; }
      maxDepth = Math.max(maxDepth, depth);
      depths.push(depth);
    }
    return { depths, rejected, maxDepth, processed, saturated: rejected > 0 };
  }, [arrival, service, capacity]);

  return (
    <SimShell id="backpressure" title="Bounded queue & backpressure" icon={Waves}
      blurb="160 ticks of demand against a bounded queue: watch it fill, reject, and why the bound is the feature."
      footer="An unbounded queue converts overload into latency catastrophe (hours-deep backlogs). The bound converts it into fast rejection — visible, retryable, honest.">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="q-arrival" label="Arrival per tick" value={arrival} onChange={setArrival} min={20} max={250} step={5} />
        <Slider id="q-service" label="Processing per tick" value={service} onChange={setService} min={20} max={250} step={5} />
        <Slider id="q-cap" label="Queue bound" value={capacity} onChange={setCapacity} min={5} max={200} step={5} suffix=" items" />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Queue depth" value={String(sim.depths[sim.depths.length - 1] ?? 0)} tone={sim.saturated ? "bad" : "good"} />
        <Stat label="Max depth" value={String(sim.maxDepth)} tone={sim.maxDepth >= capacity ? "warn" : "good"} />
        <Stat label="Rejected (429)" value={sim.rejected.toLocaleString()} tone={sim.rejected > 0 ? "warn" : "good"} />
        <Stat label="Processed" value={sim.processed.toLocaleString()} tone="good" />
      </div>
      <div className="mt-4 flex h-24 items-end gap-[1px] rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] p-2" aria-hidden="true">
        {sim.depths.map((d, i) => (
          <span key={i} className={cn("min-w-[2px] flex-1 rounded-sm",
            d >= capacity ? "bg-red-500" : d > capacity * 0.8 ? "bg-[color:var(--color-orange)]" : "bg-[color:var(--color-teal)]")}
            style={{ height: `${Math.max(4, (d / Math.max(capacity, sim.maxDepth)) * 100)}%` }} />
        ))}
      </div>
      <p className="mt-2 text-xs text-[color:var(--color-inksub)]">
        {arrival <= service
          ? "Under capacity: the queue drains, depth stays low. This is the only regime where 'the queue absorbs spikes' is true."
          : `Over capacity by ${arrival - service}/tick: the queue fills to the bound in ~${Math.ceil(capacity / (arrival - service))} ticks, then every excess item is rejected. Bigger queues only delay this.`}
      </p>
    </SimShell>
  );
}

/** 6. Token bucket (animated) ---------------------------------------------- */

function TokenBucketSim() {
  const [rate, setRate] = useState(40);
  const [burst, setBurst] = useState(100);
  const [demand, setDemand] = useState(70);
  const [tick, setTick] = useState(0);

  const history = useMemo(() => {
    let tokens = burst;
    const rows: Array<{ t: number; admitted: number; rejected: number; tokens: number }> = [];
    for (let t = 0; t < 60; t++) {
      tokens = Math.min(burst, tokens + rate);
      const admitted = Math.min(demand, Math.floor(tokens));
      tokens -= admitted;
      rows.push({ t, admitted, rejected: demand - admitted, tokens });
    }
    return rows;
  }, [rate, burst, demand]);

  useEffect(() => setTick(0), [rate, burst, demand]);
  const playing = tick > 0 && tick < 60;
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setTick((v) => Math.min(v + 1, 60)), 90);
    return () => clearInterval(t);
  }, [playing]);

  const current = history[Math.max(0, tick - 1)] ?? { t: 0, admitted: 0, rejected: 0, tokens: burst };
  const totalAdmitted = history.slice(0, tick).reduce((s, r) => s + r.admitted, 0);
  const totalRejected = history.slice(0, tick).reduce((s, r) => s + r.rejected, 0);
  const fill = current.tokens / burst;

  return (
    <SimShell id="token-bucket" title="Token bucket, animated" icon={Gauge}
      blurb="Tokens refill at the steady rate; bursts spend the bucket; sustained over-demand is rejected forever."
      footer="The bucket buys bursts, not bandwidth: sustained demand above the refill rate is rejected by design. Pair with Retry-After so rejected callers back off instead of hammering.">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider id="tb-rate" label="Refill rate" value={rate} onChange={setRate} min={5} max={120} step={5} suffix=" tokens/s" />
        <Slider id="tb-burst" label="Bucket capacity" value={burst} onChange={setBurst} min={20} max={200} step={10} suffix=" tokens" />
        <Slider id="tb-demand" label="Demand" value={demand} onChange={setDemand} min={5} max={200} step={5} suffix=" req/s" />
      </div>
      <div className="mt-4 flex items-center gap-5">
        <div className="relative h-32 w-20 overflow-hidden rounded-b-3xl rounded-t-lg border-2 border-[color:var(--color-line)] bg-white" aria-label={`Bucket with ${Math.round(current.tokens)} of ${burst} tokens`}>
          <div className="absolute bottom-0 left-0 right-0 bg-[color:var(--color-teal)] transition-all duration-150"
            style={{ height: `${fill * 100}%` }} />
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-[color:var(--color-orange)]" />
        </div>
        <div className="grid flex-1 gap-2 sm:grid-cols-3">
          <Stat label="Second" value={`${current.t + 1}/60`} />
          <Stat label="Admitted this second" value={String(current.admitted)} tone={current.admitted === demand ? "good" : "warn"} />
          <Stat label="Rejected this second" value={String(current.rejected)} tone={current.rejected > 0 ? "bad" : "good"} />
        </div>
        <Button size="sm" onClick={() => setTick(playing ? 0 : 1)}>
          {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />} {playing ? "pause" : "play"}
        </Button>
      </div>
      <div className="mt-4 flex h-20 items-end gap-[2px]" aria-hidden="true">
        {history.slice(0, tick).map((r, i) => (
          <span key={i} className={cn("min-w-[2px] flex-1 rounded-sm", r.rejected > 0 ? "bg-red-400" : "bg-[color:var(--color-teal)]")}
            style={{ height: `${(r.admitted / Math.max(demand, 1)) * 100}%` }} />
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        <Stat label="Total admitted" value={totalAdmitted.toLocaleString()} />
        <Stat label="Total rejected" value={totalRejected.toLocaleString()} tone={totalRejected > 0 ? "warn" : "good"} />
        <Stat label="Admission ratio" value={`${tick > 0 ? Math.round((totalAdmitted / Math.max(totalAdmitted + totalRejected, 1)) * 100) : 100}%`} />
      </div>
    </SimShell>
  );
}

const SIMS = [
  { id: "hash-ring", title: "Hash ring", icon: Share2 },
  { id: "breaker", title: "Circuit breaker", icon: CircuitBoard },
  { id: "cache", title: "LRU cache", icon: Atom },
  { id: "cap", title: "CAP explorer", icon: GitBranch },
  { id: "backpressure", title: "Backpressure", icon: Waves },
  { id: "token-bucket", title: "Token bucket", icon: Gauge },
];

export default function Simulations() {
  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Systems lab"
        title="Watch the architecture move"
        sub="Six live simulators for the mechanisms every design argument is really about: consistent hashing, circuit breakers, LRU caching, CAP trade-offs, bounded queues and token buckets. Every sim runs locally, instantly, with no backend."
      />
      <div className="flex flex-wrap gap-2">
        {SIMS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[color:var(--color-inksub)] transition-colors hover:border-[color:var(--color-teal)] hover:text-[color:var(--color-teal-deep)]">
            <s.icon size={13} aria-hidden="true" /> {s.title}
          </a>
        ))}
      </div>
      <div className="space-y-6">
        <HashRingSim />
        <BreakerSim />
        <CacheSim />
        <CapSim />
        <QueueSim />
        <TokenBucketSim />
      </div>
      <Card className="border-l-4 border-l-[color:var(--color-orange)]">
        <div className="flex items-center gap-2"><Badge tone="orange">Teaching mode</Badge></div>
        <p className="mt-2 text-sm leading-6 text-[color:var(--color-inksub)]">
          These simulators are teaching models, not production code: they compress time, idealize timing and exist to build the intuition that lets you argue from mechanisms instead of folklore. Pair each one with its field-guide topic (see <strong>Learn → Field guide</strong>) and the <strong>Toolbox</strong> calculators for the numeric versions.
        </p>
      </Card>
    </div>
  );
}
