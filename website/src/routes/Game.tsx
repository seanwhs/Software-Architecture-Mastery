import { useEffect, useMemo, useRef, useState } from "react";
import { HelpCircle, Sparkles, Trash2 } from "lucide-react";
import { Badge, Card, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { GameScene } from "../game/GameScene";
import { evaluate, NODE_META, SCENARIOS, type NodeKind, type Placement, type Scenario } from "../game/engine";
import { recordScenario } from "../lib/tracker";

function Meters({ label, value, target, unit, good }: { label: string; value: string; target: string; unit: string; good: boolean }) {
  return (
    <div className={`rounded-xl border p-3 ${good ? "border-[#bcd8d3] bg-[color:var(--color-teal-soft)]" : "border-[#f0c7ae] bg-[color:var(--color-orange-soft)]"}`}>
      <div className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">{label}</div>
      <div className="font-[family-name:var(--font-num)] text-lg font-bold">{value}<span className="text-xs font-medium"> {unit}</span></div>
      <div className="text-[11px] text-[color:var(--color-inksub)]">target {target}</div>
    </div>
  );
}

/** One passing town per scenario — the same layouts asserted by checks/check-simulation.mjs. */
const EXAMPLES: Record<string, NodeKind[]> = {
  "launch-day": ["gateway", "gateway", "service", "service", "queue", "database"],
  "report-rush": ["gateway", "gateway", "service", "service", "cache", "database"],
  "region-outage": ["gateway", "gateway", "service", "service", "database", "replica", "cdn"],
};

const BLOCK_GUIDE: Array<[NodeKind, string]> = [
  ["gateway", "Front door. The request path needs one (a second buys +0.3 % availability and splits queueing)."],
  ["service", "Does the work. Two or more = +0.3 % availability; each extra also cuts processing time."],
  ["database", "The store. Required — no path passes without gateway + service + database."],
  ["cache", "Serves hot reads so the origin rests. Mandatory for Report Rush; big latency win."],
  ["queue", "Absorbs write/read spikes. Launch Day punishes its absence with +20 ms."],
  ["cdn", "Static assets at the edge: 15 ms off the path for 1 point — the cheapest block."],
  ["replica", "Standby copy for reads. +0.35 % availability; the only answer to Region Outage."],
];

export default function Game() {
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0]!);
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [selected, setSelected] = useState<NodeKind>("gateway");
  const result = useMemo(() => evaluate(scenario, placements), [scenario, placements]);
  const recordedRef = useRef<string>("");

  // Mastery tracker: a passing town records the scenario (localStorage only).
  useEffect(() => {
    if (result.passed && recordedRef.current !== scenario.id) {
      recordScenario(window.localStorage, scenario.id);
      window.dispatchEvent(new Event("tracker-changed"));
      recordedRef.current = scenario.id;
    }
  }, [result.passed, scenario.id]);

  const place = (col: number, row: number) => {
    setPlacements((prev) => [...prev, { id: `n${prev.length + 1}-${Date.now() % 100000}`, kind: selected!, col, row }]);
  };
  const remove = (id: string) => setPlacements((prev) => prev.filter((p) => p.id !== id));
  const reset = () => { setPlacements([]); recordedRef.current = ""; };
  const placeTown = (kinds: NodeKind[]) => {
    setPlacements(kinds.map((kind, i) => ({ id: `ex${i}-${Date.now() % 100000}`, kind, col: i % 5, row: Math.floor(i / 5) })));
  };
  const switchScenario = (s: Scenario) => { setScenario(s); setPlacements([]); recordedRef.current = ""; };

  return (
    <div className="space-y-5">
      <SectionTitle
        kicker="3D simulation"
        title="StackTown — capacity planning as a city builder"
        sub="Place infrastructure blocks on the grid to meet the scenario's service-level objectives within budget. Scoring is deterministic (same placements ⇒ same score). New here? Read How to play below, or press ‘Try a passing town’ to watch a worked answer — then clear it and design your own."
      />

      <Card className="flex flex-wrap items-center gap-2 p-4">
        <span className="text-xs font-semibold text-[color:var(--color-inksub)]">Scenario:</span>
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => switchScenario(s)}
            aria-pressed={scenario.id === s.id}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              scenario.id === s.id
                ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal)] text-white"
                : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]"
            }`}
          >
            {s.name}
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-[color:var(--color-line)]" aria-hidden="true" />
        <Button variant="outline" size="sm" onClick={() => placeTown(EXAMPLES[scenario.id] ?? [])}>
          <Sparkles size={14} aria-hidden="true" /> Try a passing town
        </Button>
        <Button variant="outline" size="sm" onClick={reset}>
          <Trash2 size={14} aria-hidden="true" /> Clear blocks
        </Button>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <HelpCircle size={17} className="text-[color:var(--color-teal)]" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">How to play</h2>
        </div>
        <ol className="mt-3 grid gap-2 text-xs leading-relaxed text-[color:var(--color-inksub)] sm:grid-cols-2 lg:grid-cols-4">
          <li><span className="font-[family-name:var(--font-num)] font-bold text-[color:var(--color-teal)]">1.</span> <b className="text-[color:var(--color-ink)]">Pick a scenario</b> (buttons above the map). It sets your budget and two targets: p95 latency and availability.</li>
          <li><span className="font-[family-name:var(--font-num)] font-bold text-[color:var(--color-teal)]">2.</span> <b className="text-[color:var(--color-ink)]">Choose a block</b> from the palette (right column), then <b className="text-[color:var(--color-ink)]">click an empty tile</b> in the 3D town to build it. Every block costs points; overspending the budget fails instantly.</li>
          <li><span className="font-[family-name:var(--font-num)] font-bold text-[color:var(--color-teal)]">3.</span> <b className="text-[color:var(--color-ink)]">Drag to orbit, scroll to zoom; click a placed block</b> to demolish it. The four meters update live with every change.</li>
          <li><span className="font-[family-name:var(--font-num)] font-bold text-[color:var(--color-teal)]">4.</span> <b className="text-[color:var(--color-ink)]">PASS</b> appears when you hit both targets inside budget — the scenario is then logged to your mastery tracker. “Reviewer notes” explain every miss; iterate until the panel approves.</li>
        </ol>
        <div className="mt-4 grid gap-1.5 border-t border-[color:var(--color-line)] pt-3 text-xs leading-relaxed text-[color:var(--color-inksub)] sm:grid-cols-2">
          {BLOCK_GUIDE.map(([k, hint]) => (
            <div key={k} className="flex items-start gap-2">
              <span aria-hidden="true" className="mt-0.5 h-3 w-3 shrink-0 rounded-sm" style={{ background: NODE_META[k].color }} />
              <p><b className="text-[color:var(--color-ink)]">{NODE_META[k].label} ({NODE_META[k].cost}p)</b> — {hint}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden p-0">
          <div className="h-[420px] w-full sm:h-[480px]">
            <GameScene placements={placements} selected={selected} onPlace={place} onRemove={remove} />
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-4">
            <Badge tone="orange">{scenario.name}</Badge>
            <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-inksub)]">{scenario.description}</p>
          </Card>

          <Card className="p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Blocks ({result.spent}/{scenario.budget} budget)</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(NODE_META) as NodeKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setSelected(k)}
                  aria-pressed={selected === k}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                    selected === k ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]" : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] hover:border-[color:var(--color-teal)]"
                  }`}
                >
                  <span aria-hidden="true" className="h-3.5 w-3.5 rounded-sm" style={{ background: NODE_META[k].color }} />
                  {NODE_META[k].label}
                  <span className="ml-auto font-[family-name:var(--font-num)] text-[10px] text-[color:var(--color-inksub)]">{NODE_META[k].cost}p</span>
                </button>
              ))}
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <Meters label="p95 latency" value={result.p95 === Infinity ? "—" : String(result.p95)} target={`≤ ${scenario.slo.p95}`} unit="ms" good={result.p95 <= scenario.slo.p95} />
            <Meters label="Availability" value={result.availability === 0 ? "—" : String(result.availability)} target={`≥ ${scenario.slo.availability}`} unit="%" good={result.availability >= scenario.slo.availability} />
            <Meters label="Budget" value={String(result.spent)} target={`≤ ${scenario.budget}`} unit="pts" good={result.withinBudget} />
            <div className={`rounded-xl border p-3 ${result.passed ? "border-[#bcd8d3] bg-[color:var(--color-teal-soft)]" : "border-[color:var(--color-line)] bg-[color:var(--color-surface)]"}`}>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Review panel</div>
              <div className="mt-1 text-lg font-bold">{result.passed ? "PASS" : "PENDING"}</div>
              <div className="text-[11px] text-[color:var(--color-inksub)]">{result.passed ? "SLO met · logged to tracker" : "adjust the town"}</div>
            </div>
          </div>

          <Card className="p-4">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Reviewer notes</h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[color:var(--color-inksub)]" aria-live="polite">
              {result.messages.map((m, i) => <li key={i}>· {m}</li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
