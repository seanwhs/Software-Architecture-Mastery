import { useMemo, useState } from "react";
import { Award, ClipboardList, Clock, Download, HelpCircle, Pause, Play, RotateCcw, Swords } from "lucide-react";
import { Card, SectionTitle, Badge } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { KATAS, type Kata } from "../lib/katas";
import { buildSessionMarkdown, fmtClock, saveScore, usePractice, scoreRubric } from "../lib/practice";
import { cn } from "../lib/utils";

const DIFF_TONE = { "warm-up": "teal", core: "orange", advanced: "orange" } as const;

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function KataDetail({ kata }: { kata: Kata }) {
  const { notes, setNotes, countdown } = usePractice(`kata:${kata.id}`, kata.minutes);
  const [scores, setScores] = useState<number[]>(() => kata.rubric.map(() => -1));
  const [exported, setExported] = useState(false);
  const allScored = scores.every((s) => s >= 0);
  const result = useMemo(() => (allScored ? scoreRubric(scores.map((s) => s + 1), kata.rubric.map((r) => r.weight)) : null), [scores, kata]);

  const score = (i: number, v: number) => setScores((s) => s.map((old, idx) => (idx === i ? v : old)));

  const exportSession = () => {
    const lines = kata.rubric.map((r, i) => `${["not covered", "partial", "full"][scores[i]! + 1] ?? "unscored"} — ${r.criterion} (weight ${r.weight})`);
    downloadMarkdown(`${kata.id}-session.md`, buildSessionMarkdown(`Kata: ${kata.title}`, kata.minutes, notes, lines, result?.pct ?? null));
    if (result) { saveScore(`kata:${kata.id}`, result.pct); setExported(true); }
  };

  return (
    <div className="space-y-5">
      <Card className="border-l-4 border-l-[color:var(--color-teal)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><Badge tone={DIFF_TONE[kata.difficulty]}>{kata.difficulty}</Badge><Badge tone="muted">timebox {kata.minutes} min</Badge></div>
            <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[color:var(--color-teal-deep)]">{kata.title}</h2>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--color-line)] bg-white px-4 py-2">
            <span className="font-[family-name:var(--font-num)] text-2xl font-bold tabular-nums" style={{ color: countdown.secondsLeft === 0 ? "#b91c1c" : "var(--color-teal-deep)" }}>
              {fmtClock(countdown.secondsLeft)}
            </span>
            <div className="flex gap-1.5">
              <Button size="sm" onClick={() => countdown.setRunning((r) => !r)} aria-label={countdown.running ? "Pause timer" : "Start timer"}>
                {countdown.running ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              </Button>
              <Button size="sm" variant="outline" onClick={countdown.reset} aria-label="Reset timer"><RotateCcw size={14} aria-hidden="true" /></Button>
            </div>
          </div>
        </div>
        <p className="mt-3 text-sm leading-7 text-[color:var(--color-ink)]">{kata.scenario}</p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card><h3 className="mb-2 font-semibold"><ClipboardList size={15} className="mr-1 inline text-[color:var(--color-teal)]" aria-hidden="true" /> Functional needs</h3>
          <ul className="space-y-1.5 text-sm leading-6">{kata.functional.map((f) => <li key={f} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-teal)]" aria-hidden="true" />{f}</li>)}</ul></Card>
        <Card><h3 className="mb-2 font-semibold"><Clock size={15} className="mr-1 inline text-[color:var(--color-teal)]" aria-hidden="true" /> Quality attributes</h3>
          <ul className="space-y-1.5 text-sm leading-6">{kata.nfr.map((f) => <li key={f} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-orange)]" aria-hidden="true" />{f}</li>)}</ul></Card>
        <Card><h3 className="mb-2 font-semibold">Constraints</h3>
          <ul className="space-y-1.5 text-sm leading-6">{kata.constraints.map((f) => <li key={f} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-inksub)]" aria-hidden="true" />{f}</li>)}</ul></Card>
      </div>

      <Card>
        <details>
          <summary className="flex cursor-pointer items-center gap-2 font-semibold"><HelpCircle size={15} className="text-[color:var(--color-teal)]" aria-hidden="true" /> Questions a strong architect asks first (reveal after your first pass)</summary>
          <ul className="mt-3 space-y-1.5 text-sm leading-6 text-[color:var(--color-inksub)]">{kata.questions.map((q) => <li key={q} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-teal)]" aria-hidden="true" />{q}</li>)}</ul>
        </details>
      </Card>

      <Card>
        <h3 className="font-semibold">Design notes <span className="ml-1 text-xs font-normal text-[color:var(--color-inksub)]">(saved locally as you type)</span></h3>
        <textarea id="kata-notes" aria-label={`Design notes for ${kata.title}`} value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder="Sketch the design: boundaries, data flows, the tenancy decision, the failure story, what you would verify first…"
          className="mt-3 min-h-40 w-full rounded-xl border border-[color:var(--color-line)] bg-white p-3 font-[family-name:var(--font-num)] text-sm leading-6" />
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold"><Award size={15} className="mr-1 inline text-[color:var(--color-orange-deep)]" aria-hidden="true" /> Score yourself against the rubric</h3>
          {result && <Badge tone={result.tone === "good" ? "teal" : "orange"}>{result.pct}% · {result.tone === "good" ? "defended" : "developing"}</Badge>}
        </div>
        <div className="mt-3 space-y-3">
          {kata.rubric.map((r, i) => (
            <div key={r.criterion} className="rounded-xl border border-[color:var(--color-line)] bg-white p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{r.criterion} <span className="ml-1 font-normal text-xs text-[color:var(--color-inksub)]">weight {r.weight}</span></div>
                  <div className="mt-0.5 text-xs leading-5 text-[color:var(--color-inksub)]">Looks like: {r.looksLike}</div>
                </div>
                <div className="flex gap-1" role="group" aria-label={`Score for ${r.criterion}`}>
                  {["missed", "partial", "full"].map((label, v) => (
                    <button key={label} onClick={() => score(i, v)}
                      className={cn("rounded-lg px-2.5 py-1 text-xs font-semibold",
                        scores[i] === v ? "bg-[color:var(--color-teal)] text-white" : "bg-[color:var(--color-surface2)] text-[color:var(--color-inksub)]")}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        {result && <p className={cn("mt-3 text-sm leading-6", result.tone === "good" ? "text-[color:var(--color-teal-deep)]" : "text-[color:var(--color-orange-deep)]")}>{result.verdict}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" onClick={exportSession} disabled={!allScored}><Download size={14} aria-hidden="true" /> Export session (.md)</Button>
          <Button size="sm" variant="outline" onClick={() => { setScores(kata.rubric.map(() => -1)); setExported(false); }}><RotateCcw size={14} aria-hidden="true" /> Clear scoring</Button>
        </div>
        {exported && <p className="mt-2 text-xs text-[color:var(--color-inksub)]">Session downloaded and score recorded — your kata history appears in the <strong>Tracker</strong>.</p>}
      </Card>
    </div>
  );
}

export default function Katas() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = KATAS.find((k) => k.id === activeId);
  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Practice arena"
        title="Architecture katas"
        sub="Eight under-specified, realistic scenarios — the exercise is the questions you ask and the trade-offs you defend, not the first diagram. Timebox it, take notes, score yourself against the rubric, export the session."
      />
      {!active ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {KATAS.map((k) => (
            <button key={k.id} onClick={() => setActiveId(k.id)} className="group text-left">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <div className="flex items-center gap-2">
                  <Badge tone={DIFF_TONE[k.difficulty]}>{k.difficulty}</Badge>
                  <Badge tone="muted">{k.minutes} min</Badge>
                </div>
                <h3 className="mt-2 flex items-center gap-2 font-[family-name:var(--font-heading)] text-lg font-bold"><Swords size={16} className="text-[color:var(--color-teal)]" aria-hidden="true" /> {k.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-[color:var(--color-inksub)]">{k.blurb}</p>
              </Card>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <Button size="sm" variant="outline" onClick={() => setActiveId(null)}>← All katas</Button>
          <KataDetail kata={active} />
        </div>
      )}
    </div>
  );
}
