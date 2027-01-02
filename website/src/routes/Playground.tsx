import { useMemo, useState } from "react";
import { Calculator, Gauge, Timer, Layers, Hourglass, Coins } from "lucide-react";
import { Card, SectionTitle, Badge } from "../components/ui/card";
import { cn } from "../lib/utils";
import { burnAlerts, burnRate, sloBudget, unitEconomics } from "../lib/ops";

/** Numeric field with label + optional unit suffix. */
function NumField({ id, label, value, onChange, step = "1", min = "0", max, suffix, hint }: {
  id: string; label: string; value: number; onChange: (v: number) => void; step?: string; min?: string; max?: string; suffix?: string; hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">{label}</label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          aria-label={`${label}${suffix ? ` in ${suffix}` : ""}`}
          type="number"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => { const v = Number(e.target.value); onChange(Number.isFinite(v) ? v : 0); }}
          className="w-28 rounded-lg border border-[color:var(--color-line)] bg-white px-2 py-1.5 text-sm font-[family-name:var(--font-num)]"
        />
        {suffix && <span className="text-xs text-[color:var(--color-inksub)]">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-[11px] leading-4 text-[color:var(--color-inksub)]">{hint}</p>}
    </div>
  );
}

function Out({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" | "bad" }) {
  return (
    <div className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)] px-4 py-3">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-[color:var(--color-inksub)]">{label}</div>
      <div className={cn(
        "font-[family-name:var(--font-num)] text-xl font-bold",
        tone === "good" && "text-[color:var(--color-teal-deep)]",
        tone === "warn" && "text-[color:var(--color-orange-deep)]",
        tone === "bad" && "text-red-700",
        !tone && "text-[color:var(--color-ink)]",
      )}>{value}</div>
    </div>
  );
}

function ToolCard({ title, icon: Icon, children, blurb }: { title: string; icon: typeof Gauge; children: React.ReactNode; blurb: string }) {
  return (
    <Card className="scroll-mt-24">
      <div className="mb-3 flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color:var(--color-teal-soft)] text-[color:var(--color-teal-deep)]"><Icon size={19} aria-hidden="true" /></span>
        <div>
          <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">{title}</h2>
          <p className="mt-0.5 text-xs leading-5 text-[color:var(--color-inksub)]">{blurb}</p>
        </div>
      </div>
      {children}
    </Card>
  );
}

const fmtMs = (v: number) => v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${v.toFixed(v < 10 ? 2 : 0)} ms`;
const fmtPct = (v: number) => `${(v * 100).toFixed(3).replace(/\.?0+$/, "")}%`;

function AvailabilityTool() {
  const [nines, setNines] = useState(99.9);
  const [deps, setDeps] = useState(3);
  const [depNines, setDepNines] = useState(99.5);
  const result = useMemo(() => {
    const perYearMin = (100 - nines) / 100 * 365 * 24 * 60;
    const chain = Math.pow(depNines / 100, deps) * 100;
    return { perYearMin, chain };
  }, [nines, deps, depNines]);
  return (
    <ToolCard title="Availability & error budget" icon={Gauge} blurb="Translate a target into real downtime, and see what a serial dependency chain does to it.">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField id="av-target" label="Target availability" value={nines} onChange={setNines} step="0.01" min="50" max="100" suffix="% uptime" />
        <NumField id="av-deps" label="Serial dependencies" value={deps} onChange={setDeps} step="1" min="0" hint="Each adds a failure chance to the chain" />
        <NumField id="av-depnines" label="Each dependency's uptime" value={depNines} onChange={setDepNines} step="0.1" min="50" max="100" suffix="%" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Downtime per year" value={`${result.perYearMin < 60 ? result.perYearMin.toFixed(1) + " min" : (result.perYearMin / 60).toFixed(1) + " h"}`} tone={result.perYearMin <= 526 ? "good" : result.perYearMin <= 877 ? "warn" : "bad"} />
        <Out label="Error budget (28d window)" value={`${((100 - nines) / 100 * 28 * 24 * 60).toFixed(0)} min`} />
        <Out label="Chain availability" value={`${result.chain.toFixed(2)}%`} tone={result.chain >= nines ? "good" : "bad"} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        Chain = {depNines}%^{deps}: every serial dependency multiplies its own failure rate into yours. Parallel (redundant) components raise availability instead — the opposite math.
      </p>
    </ToolCard>
  );
}

function QueueingTool() {
  const [arrival, setArrival] = useState(90);
  const [serviceMs, setServiceMs] = useState(8);
  const [instances, setInstances] = useState(1);
  const result = useMemo(() => {
    const capacityPerSec = instances / (serviceMs / 1000);
    const rho = arrival / capacityPerSec;
    // M/M/1-style wait approximation spread across instances (course-level model)
    const waitMs = rho >= 1 ? NaN : (rho / (1 - rho)) * (serviceMs / 1000) * 1000 / instances;
    const concurrency = arrival * (waitMs + serviceMs) / 1000;
    return { rho, waitMs, concurrency, capacityPerSec };
  }, [arrival, serviceMs, instances]);
  return (
    <ToolCard title="Queueing & Little's Law" icon={Hourglass} blurb="L = λ × W. Watch utilization climb past ~70% and the queue blow up non-linearly.">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField id="q-arrival" label="Arrival rate λ" value={arrival} onChange={setArrival} step="5" min="0" suffix="req/s" />
        <NumField id="q-service" label="Service time" value={serviceMs} onChange={setServiceMs} step="1" min="0.1" suffix="ms per request" />
        <NumField id="q-instances" label="Instances" value={instances} onChange={setInstances} step="1" min="1" suffix="parallel workers" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Utilization ρ" value={result.rho >= 1 ? "saturated" : `${(result.rho * 100).toFixed(0)}%`} tone={result.rho >= 1 ? "bad" : result.rho > 0.7 ? "warn" : "good"} />
        <Out label="Mean queue wait" value={Number.isNaN(result.waitMs) ? "∞ (overloaded)" : fmtMs(result.waitMs)} tone={result.rho >= 1 ? "bad" : result.waitMs > serviceMs ? "warn" : "good"} />
        <Out label="Concurrency needed (L)" value={Number.isNaN(result.waitMs) ? "—" : result.concurrency.toFixed(0) + " req in flight"} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        Rule of thumb: provision for ρ ≤ 0.7 at peak. Past that point each extra request costs disproportionately more — the math behind "it worked in the load test, then fell over".
      </p>
    </ToolCard>
  );
}

function CacheTool() {
  const [hitRatio, setHitRatio] = useState(95);
  const [cacheMs, setCacheMs] = useState(1);
  const [originMs, setOriginMs] = useState(120);
  const [originWrites, setOriginWrites] = useState(500);
  const result = useMemo(() => {
    const h = hitRatio / 100;
    const amat = cacheMs + (1 - h) * originMs;
    const originQps = originWrites * (1 - h);
    const speedup = originMs / amat;
    return { amat, originQps, speedup };
  }, [hitRatio, cacheMs, originMs, originWrites]);
  return (
    <ToolCard title="Cache effectiveness (AMAT)" icon={Timer} blurb="AMAT = hit time + miss ratio × miss penalty. See how little miss ratio you can afford when the origin is slow.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumField id="c-hit" label="Hit ratio" value={hitRatio} onChange={setHitRatio} step="1" min="0" max="100" suffix="%" />
        <NumField id="c-cache" label="Cache latency" value={cacheMs} onChange={setCacheMs} step="0.1" min="0" suffix="ms" />
        <NumField id="c-origin" label="Origin latency" value={originMs} onChange={setOriginMs} step="10" min="0" suffix="ms" />
        <NumField id="c-ops" label="Read operations" value={originWrites} onChange={setOriginWrites} step="50" min="0" suffix="ops/s" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Average access time" value={fmtMs(result.amat)} tone={result.amat < 10 ? "good" : result.amat < originMs / 2 ? "warn" : "bad"} />
        <Out label="Origin load" value={`${result.originQps.toFixed(0)} ops/s`} tone={result.originQps < 50 ? "good" : "warn"} />
        <Out label="Speedup vs no cache" value={`${result.speedup.toFixed(1)}×`} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        The Premature Cache lesson applies: a great hit ratio does not guarantee fresh data. Pair this tool with a staleness budget (maximum tolerable age of served values).
      </p>
    </ToolCard>
  );
}

function ShardingTool() {
  const [rows, setRows] = useState(200_000_000);
  const [growth, setGrowth] = useState(30);
  const [shards, setShards] = useState(8);
  const [horizon, setHorizon] = useState(3);
  const result = useMemo(() => {
    const projected = rows * Math.pow(1 + growth / 100, horizon);
    const perShard = projected / shards;
    const shardLimit = 250_000_000;
    const yearsLeft = shards * shardLimit / rows > 1 ? Math.log(shards * shardLimit / rows) / Math.log(1 + growth / 100) : 0;
    return { projected, perShard, yearsLeft, overflow: perShard > shardLimit };
  }, [rows, growth, shards, horizon]);
  return (
    <ToolCard title="Sharding & capacity planner" icon={Layers} blurb="Project data growth and check whether your partition plan holds the horizon. Assumes a comfortable ~250M rows per shard.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <NumField id="s-rows" label="Rows today" value={rows} onChange={setRows} step="10000000" suffix="rows" />
        <NumField id="s-growth" label="Growth rate" value={growth} onChange={setGrowth} step="5" suffix="% per year" />
        <NumField id="s-shards" label="Shards" value={shards} onChange={setShards} step="1" min="1" />
        <NumField id="s-years" label="Planning horizon" value={horizon} onChange={setHorizon} step="1" min="1" suffix="years" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Projected rows" value={`${(result.projected / 1e9).toFixed(2)} B`} />
        <Out label="Per-shard load" value={`${(result.perShard / 1e6).toFixed(1)} M`} tone={result.overflow ? "bad" : result.perShard > 180e6 ? "warn" : "good"} />
        <Out label="Headroom" value={result.overflow ? "reshard needed" : `${Math.max(0, result.yearsLeft).toFixed(1)} yrs at this growth`} tone={result.overflow ? "bad" : "good"} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        Row counts are one axis: also plan for the hot-partition problem (skewed keys), scatter-gather queries and resharding logistics — see the field guide's Sharding topic.
      </p>
    </ToolCard>
  );
}

function RateLimitTool() {
  const [rate, setRate] = useState(100);
  const [burst, setBurst] = useState(200);
  const [requests, setRequests] = useState(60);
  const result = useMemo(() => {
    // token bucket: tokens accrue at `rate`/s up to `burst`
    let tokens = burst;
    let admitted = 0;
    let t = 0; // seconds, second-by-second sim over 60s
    for (t = 0; t < 60; t++) {
      tokens = Math.min(burst, tokens + rate);
      const demand = requests;
      const served = Math.min(demand, Math.floor(tokens));
      admitted += served;
      tokens -= served;
    }
    return { admitted, rejected: 60 * requests - admitted, admitRate: admitted / (60 * requests) };
  }, [rate, burst, requests]);
  return (
    <ToolCard title="Rate limiter (token bucket)" icon={Calculator} blurb="Simulate 60 seconds of constant demand against a token bucket: steady refill rate, burst capacity.">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField id="r-rate" label="Refill rate" value={rate} onChange={setRate} step="10" min="1" suffix="tokens/s" />
        <NumField id="r-burst" label="Bucket capacity" value={burst} onChange={setBurst} step="50" min="1" suffix="tokens (burst)" />
        <NumField id="r-demand" label="Demand" value={requests} onChange={setRequests} step="10" min="1" suffix="req/s, sustained" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Out label="Admitted in 60s" value={result.admitted.toLocaleString()} tone="good" />
        <Out label="Rejected (429)" value={result.rejected.toLocaleString()} tone={result.rejected === 0 ? "good" : "warn"} />
        <Out label="Admission ratio" value={fmtPct(result.admitRate)} tone={result.admitRate > 0.9 ? "good" : result.admitRate > 0.7 ? "warn" : "bad"} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        Sustained demand above the refill rate is rejected forever — the bucket only buys burst. Set client expectations with Retry-After, and budget retries so rejected callers back off rather than hammering.
      </p>
    </ToolCard>
  );
}

function SloTool() {
  const [target, setTarget] = useState(99.9);
  const [rps, setRps] = useState(500);
  const [bad, setBad] = useState(2);
  const budget = useMemo(() => sloBudget(target / 100, 28, rps * 86400), [target, rps]);
  const burn = useMemo(() => burnRate(target / 100, 1, bad * 3600, rps * 3600), [target, rps, bad]);
  const alerts = useMemo(() => burnAlerts(burn, burn), [burn]);
  const page = alerts.find((a) => a.fires && a.sev === "page");
  return (
    <ToolCard title="Error budget & burn rate" icon={Timer} blurb="28-day budget from target and traffic, plus the burn rate for a bad hour — the two numbers every reliability conversation starts from.">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField id="s-target" label="SLO target" value={target} onChange={setTarget} step="0.01" min="99" max="99.99" suffix="%" />
        <NumField id="s-rps" label="Traffic" value={rps} onChange={setRps} step="10" min="10" suffix="req/s" />
        <NumField id="s-bad" label="Bad requests this hour" value={bad} onChange={setBad} step="100" min="0" suffix="req/h" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <Out label="Budget (28d)" value={budget.budgetRequests.toLocaleString(undefined, { maximumFractionDigits: 0 })} />
        <Out label="Full-outage minutes" value={budget.budgetMinutes.toLocaleString(undefined, { maximumFractionDigits: 1 })} tone="warn" />
        <Out label="Burn rate (this hour)" value={`${burn.toLocaleString(undefined, { maximumFractionDigits: 1 })}×`} tone={burn >= 14.4 ? "bad" : burn >= 6 ? "warn" : "good"} />
        <Out label="Alert verdict" value={page ? "PAGE (fast burn)" : burn >= 1 ? "ticket (slow burn)" : "quiet"} tone={page ? "bad" : burn >= 1 ? "warn" : "good"} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        Multiwindow alerting (SRE Workbook ch. 5) pages only when short AND long windows agree; this single-window verdict is the intuition. {budget.perDay.toLocaleString(undefined, { maximumFractionDigits: 0 })} bad requests/day is the sustainable pace.
      </p>
    </ToolCard>
  );
}

function CostTool() {
  const [reqsM, setReqsM] = useState(30);
  const [compute, setCompute] = useState(8);
  const [egress, setEgress] = useState(600);
  const [fixed, setFixed] = useState(450);
  const [revenue, setRevenue] = useState(2200);
  const econ = useMemo(() => unitEconomics({
    monthlyRequests: reqsM * 1_000_000, computePerMillion: compute,
    storageGb: 250, storagePerGbMonth: 0.02, egressGb: egress, egressPerGb: 0.09,
    fixedMonthly: fixed, revenueMonthly: revenue,
  }), [reqsM, compute, egress, fixed, revenue]);
  return (
    <ToolCard title="Unit economics" icon={Coins} blurb="Cost per request from compute, egress and fixed lines — the architecture shadow on the bill, and the gross margin at your current price.">
      <div className="grid gap-4 sm:grid-cols-3">
        <NumField id="c-reqs" label="Traffic" value={reqsM} onChange={setReqsM} step="1" min="1" suffix="M req/mo" />
        <NumField id="c-compute" label="Compute cost" value={compute} onChange={setCompute} step="0.5" min="0.5" suffix="$/M req" />
        <NumField id="c-egress" label="Egress" value={egress} onChange={setEgress} step="50" min="10" suffix="GB/mo" />
        <NumField id="c-fixed" label="Fixed infra" value={fixed} onChange={setFixed} step="10" min="0" suffix="$/mo" />
        <NumField id="c-revenue" label="Revenue" value={revenue} onChange={setRevenue} step="50" min="0" suffix="$/mo" />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <Out label="Infra total" value={`$${econ.total.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo`} />
        <Out label="Per 1k requests" value={`$${(econ.perRequest * 1000).toLocaleString(undefined, { maximumFractionDigits: 4 })}`} />
        <Out label="Per M requests" value={`$${econ.perMillion.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} />
        <Out label="Gross margin" value={`${econ.marginPct.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`} tone={econ.marginPct < 0 ? "bad" : econ.marginPct < 40 ? "warn" : "good"} />
      </div>
      <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
        Shares: compute {econ.shares.compute.toLocaleString(undefined, { maximumFractionDigits: 0 })}%, storage+egress {econ.shares.data.toLocaleString(undefined, { maximumFractionDigits: 0 })}%, fixed {econ.shares.fixed.toLocaleString(undefined, { maximumFractionDigits: 0 })}%. Egress-heavy means the topology is chattier than the design intended — fix it in the architecture, not the contract.
      </p>
    </ToolCard>
  );
}

const TOOLS = [
  { id: "availability", title: "Availability", icon: Gauge },
  { id: "queueing", title: "Queueing", icon: Hourglass },
  { id: "cache", title: "Cache AMAT", icon: Timer },
  { id: "sharding", title: "Sharding", icon: Layers },
  { id: "ratelimit", title: "Rate limiting", icon: Calculator },
  { id: "slo", title: "Error budget", icon: Timer },
  { id: "cost", title: "Unit economics", icon: Coins },
];

export default function Playground() {
  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Architecture toolbox"
        title="Run the numbers"
        sub="Seven live calculators for the arithmetic every architect argues about: downtime budgets, queue blow-ups, cache economics, shard capacity, rate limits, error budgets and unit economics. Everything computes locally, instantly."
      />
      <div className="flex flex-wrap gap-2">
        {TOOLS.map((t) => (
          <a key={t.id} href={`#${t.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[color:var(--color-inksub)] transition-colors hover:border-[color:var(--color-teal)] hover:text-[color:var(--color-teal-deep)]">
            <t.icon size={13} aria-hidden="true" /> {t.title}
          </a>
        ))}
      </div>
      <div className="space-y-6">
        <div id="availability"><AvailabilityTool /></div>
        <div id="queueing"><QueueingTool /></div>
        <div id="cache"><CacheTool /></div>
        <div id="sharding"><ShardingTool /></div>
        <div id="ratelimit"><RateLimitTool /></div>
        <div id="slo"><SloTool /></div>
        <div id="cost"><CostTool /></div>
      </div>
      <Card className="border-l-4 border-l-[color:var(--color-orange)]">
        <div className="flex items-center gap-2"><Badge tone="orange">How to use these</Badge></div>
        <p className="mt-2 text-sm leading-6 text-[color:var(--color-inksub)]">
          These tools are decision aids, not oracles: they encode the course's formulas (availability chains, Little's Law, AMAT, token buckets) so you can put numbers on a trade-off during design or an incident. Bring the result to your design doc — the reasoning, not the number, is the artifact.
        </p>
      </Card>
    </div>
  );
}
