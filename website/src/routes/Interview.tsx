import { useState } from "react";
import { Brain, CheckCircle2, ChevronRight, Clock, Lightbulb, Pause, Play, RotateCcw, Target, TriangleAlert } from "lucide-react";
import { Card, SectionTitle, Badge } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { DRILLS, type Drill } from "../lib/katas";
import { fmtClock, usePractice } from "../lib/practice";
import { cn } from "../lib/utils";

const PHASES = [
  { id: "clarify", label: "Clarify scope", minutes: 4, hint: "Functional needs, scale, SLOs, constraints — ask before designing. Write them down." },
  { id: "estimate", label: "Back-of-envelope", minutes: 4, hint: "QPS, storage, fan-out, hot keys. Numbers choose the design more than opinions do." },
  { id: "surface", label: "Surface API & data model", minutes: 6, hint: "Endpoints/contracts, entities and invariants, the access patterns you will optimize." },
  { id: "deep", label: "Deep design", minutes: 12, hint: "The interesting 20%: hot paths, failure modes, consistency choices, migration story." },
  { id: "bottle", label: "Bottlenecks & trade-offs", minutes: 6, hint: "Where does it break first? What did you trade away? Name it before they ask." },
  { id: "wrap", label: "Wrap & risks", minutes: 3, hint: "Summarize the design in 60 seconds; list open risks and what you'd verify next." },
];

function DrillDetail({ drill }: { drill: Drill }) {
  const { notes, setNotes, countdown } = usePractice(`drill:${drill.id}`, drill.minutes);
  const [phase, setPhase] = useState(0);
  const [donePhases, setDonePhases] = useState<number[]>([]);
  const [showAnswers, setShowAnswers] = useState(false);

  const togglePhase = (i: number) => setDonePhases((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i]));

  return (
    <div className="space-y-5">
      <Card className="border-l-4 border-l-[color:var(--color-teal)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge tone="muted">timebox {drill.minutes} min · 6 phases</Badge>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[color:var(--color-teal-deep)]">{drill.title}</h2>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--color-line)] bg-white px-4 py-2">
            <span className="font-[family-name:var(--font-num)] text-2xl font-bold tabular-nums" style={{ color: countdown.secondsLeft === 0 ? "#b91c1c" : "var(--color-teal-deep)" }}>{fmtClock(countdown.secondsLeft)}</span>
            <div className="flex gap-1.5">
              <Button size="sm" onClick={() => countdown.setRunning((r) => !r)} aria-label={countdown.running ? "Pause timer" : "Start timer"}>
                {countdown.running ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              </Button>
              <Button size="sm" variant="outline" onClick={countdown.reset} aria-label="Reset timer"><RotateCcw size={14} aria-hidden="true" /></Button>
            </div>
          </div>
        </div>
        <p className="mt-3 rounded-xl bg-[color:var(--color-teal-soft)] p-3 text-sm leading-7 text-[color:var(--color-ink)]"><strong>Prompt:</strong> {drill.prompt}</p>
      </Card>

      <Card>
        <h3 className="font-semibold"><Clock size={15} className="mr-1 inline text-[color:var(--color-teal)]" aria-hidden="true" /> The drill: phase checklist</h3>
        <p className="mt-1 text-xs text-[color:var(--color-inksub)]">Suggested budget adds to {drill.minutes} minutes. Tick each phase as you finish it; the numbers are a discipline, not a stopwatch.</p>
        <div className="mt-3 space-y-2">
          {PHASES.map((p, i) => (
            <div key={p.id} className={cn("flex items-start gap-3 rounded-xl border p-3",
              donePhases.includes(i) ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]" : phase === i ? "border-[color:var(--color-orange)] bg-white" : "border-[color:var(--color-line)] bg-white")}>
              <input type="checkbox" id={`phase-${p.id}`} aria-label={`Mark ${p.label} done`} checked={donePhases.includes(i)} onChange={() => togglePhase(i)} className="mt-1" />
              <label htmlFor={`phase-${p.id}`} className="min-w-0 cursor-pointer">
                <span className="text-sm font-semibold">{String(i + 1).padStart(2, "0")} · {p.label} <span className="font-normal text-xs text-[color:var(--color-inksub)]">(~{p.minutes} min)</span></span>
                <span className="block text-xs leading-5 text-[color:var(--color-inksub)]">{p.hint}</span>
              </label>
              <button type="button" onClick={() => setPhase(i)} className="ml-auto shrink-0 rounded-lg bg-[color:var(--color-surface2)] px-2 py-1 text-[11px] font-semibold text-[color:var(--color-inksub)]" aria-label={`Focus phase ${p.label}`}>focus</button>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="font-semibold"><Lightbulb size={15} className="mr-1 inline text-[color:var(--color-teal)]" aria-hidden="true" /> Good clarifying questions to open with</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-6">{drill.clarifications.map((c) => <li key={c} className="flex gap-2"><ChevronRight size={14} className="mt-1 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />{c}</li>)}</ul>
        </Card>
        <Card>
          <h3 className="font-semibold"><Target size={15} className="mr-1 inline text-[color:var(--color-teal)]" aria-hidden="true" /> Back-of-envelope anchors</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-6">{drill.estimation.map((e) => (
            <li key={e} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-teal)]" aria-hidden="true" /><span>{e}</span></li>
          ))}</ul>
        </Card>
      </div>

      <Card>
        {!showAnswers ? (
          <button type="button" onClick={() => setShowAnswers(true)} className="flex w-full items-center gap-2 text-left">
            <Badge tone="orange">Reveal after your attempt</Badge>
            <span className="text-sm font-semibold text-[color:var(--color-teal-deep)]">Show what a strong answer covers →</span>
          </button>
        ) : (
          <div className="grid gap-5 lg:grid-cols-3">
            <div>
              <h3 className="font-semibold text-[color:var(--color-teal-deep)]">What is being tested</h3>
              <ul className="mt-2 space-y-1.5 text-sm leading-6">{drill.probes.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 size={14} className="mt-1 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />{p}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-semibold text-[color:var(--color-orange-deep)]">Common pitfalls</h3>
              <ul className="mt-2 space-y-1.5 text-sm leading-6">{drill.pitfalls.map((p) => <li key={p} className="flex gap-2"><TriangleAlert size={14} className="mt-1 shrink-0 text-[color:var(--color-orange)]" aria-hidden="true" />{p}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-semibold">Senior-level follow-ups</h3>
              <ul className="mt-2 space-y-1.5 text-sm leading-6">{drill.depth.map((d) => <li key={d} className="flex gap-2"><ChevronRight size={14} className="mt-1 shrink-0 text-[color:var(--color-inksub)]" aria-hidden="true" />{d}</li>)}</ul>
            </div>
          </div>
        )}
      </Card>

      <Card>
        <h3 className="font-semibold">Session notes <span className="ml-1 text-xs font-normal text-[color:var(--color-inksub)]">(saved locally as you type)</span></h3>
        <textarea id="drill-notes" aria-label={`Notes for ${drill.title}`} value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Clarifications you made, your numbers, the design sketch, what you would do differently…"
          className="mt-3 min-h-40 w-full rounded-xl border border-[color:var(--color-line)] bg-white p-3 font-[family-name:var(--font-num)] text-sm leading-6" />
      </Card>
    </div>
  );
}

export default function Interview() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = DRILLS.find((d) => d.id === activeId);
  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Design drills"
        title="System design interview trainer"
        sub="Six classic prompts with the scaffolding that makes practice transfer: a phase checklist on the clock, estimation anchors, what is actually being tested, the pitfalls, and the follow-ups seniors get asked."
      />
      {!active ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DRILLS.map((d) => (
            <button key={d.id} onClick={() => setActiveId(d.id)} className="group text-left">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <div className="flex items-center gap-2"><Badge tone="teal">{d.minutes} min</Badge></div>
                <h3 className="mt-2 flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold"><Brain size={16} className="text-[color:var(--color-teal)]" aria-hidden="true" /> {d.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-[color:var(--color-inksub)]">{d.prompt}</p>
              </Card>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <Button size="sm" variant="outline" onClick={() => setActiveId(null)}>← All drills</Button>
          <DrillDetail drill={active} />
        </div>
      )}
    </div>
  );
}
