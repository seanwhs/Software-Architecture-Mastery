import { useEffect, useMemo, useRef, useState } from "react";
import { Download, FileText, Printer, RotateCcw, Sparkles, Upload } from "lucide-react";
import { Badge, Card, CardTeal, Progress, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import {
  emptyTracker, exportTracker, importTracker, loadTracker, moduleProgress,
  recordSelfCheck, resetTrackerAndSave, saveTracker,
  type TrackerState,
} from "../lib/tracker";
import { download, loadProblemBank, problemsForModule, toCsv, type Problem } from "../lib/problemBank";

const MODULES = ["M1", "M2", "M3", "M4", "M5", "M6"] as const;

/** XP & ranks — derived from tracker state (no schema change), honoring every signal the tracker already records. */
const RANKS = [
  { at: 0, name: "Reader" },
  { at: 150, name: "Apprentice Architect" },
  { at: 400, name: "Journeyman Architect" },
  { at: 800, name: "Design Reviewer" },
  { at: 1400, name: "Systems Architect" },
  { at: 2200, name: "Master Architect" },
];

function deriveXp(state: TrackerState): { xp: number; rank: string; nextAt: number; nextName: string; streak: number } {
  const visited = Object.keys(state.visited).length * 10;
  const labs = Object.values(state.labs).filter((l) => l.done).length * 50;
  const quizAttempts = Object.values(state.selfCheck);
  const quiz = quizAttempts.reduce((s, q) => s + (q.correct > 0 ? 20 + Math.round((q.correct / Math.max(q.attempts, 1)) * 30) : 0), 0);
  const game = state.game.scenariosPassed.length * 60;
  const xp = visited + labs + quiz + game;
  let idx = 0;
  for (let i = 0; i < RANKS.length; i++) if (xp >= RANKS[i]!.at) idx = i;
  const rank = RANKS[idx]!.name;
  const next = RANKS[Math.min(idx + 1, RANKS.length - 1)]!;
  // streak: consecutive days ending today or yesterday with at least one visit
  const days = new Set(Object.values(state.visited).map((iso) => iso.slice(0, 10)));
  let streak = 0;
  const d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { streak++; d.setDate(d.getDate() - 1); }
  return { xp, rank, nextAt: next.at, nextName: next.name, streak };
}

function Quiz({ moduleId, onScore }: { moduleId: (typeof MODULES)[number]; onScore: (correct: number, total: number) => void }) {
  const [problems, setProblems] = useState<Problem[] | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [graded, setGraded] = useState(false);

  useEffect(() => {
    setProblems(null); setAnswers({}); setGraded(false);
    void loadProblemBank().then((bank) => setProblems(problemsForModule(bank, moduleId)));
  }, [moduleId]);

  if (!problems) return <p className="text-xs text-[color:var(--color-inksub)]" role="status">Loading questions…</p>;
  if (problems.length === 0) return <p className="text-xs text-[color:var(--color-inksub)]">No quiz items for this module.</p>;

  const mcq = problems.filter((p) => p.type === "mcq");
  const correct = mcq.filter((p) => answers[p.id] === p.answer).length;

  return (
    <div className="space-y-3">
      {mcq.map((p, qi) => (
        <div key={p.id} className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/50 p-3">
          <p className="text-sm font-medium">{qi + 1}. {p.prompt}</p>
          <div className="mt-2 grid gap-1.5">
            {(p.options ?? []).map((opt, oi) => {
              const chosen = answers[p.id] === oi;
              const isRight = graded && oi === p.answer;
              const isWrongPick = graded && chosen && oi !== p.answer;
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={graded}
                  onClick={() => setAnswers((a) => ({ ...a, [p.id]: oi }))}
                  className={`rounded-lg border px-3 py-1.5 text-left text-xs transition-colors ${
                    isRight ? "border-[#bcd8d3] bg-[color:var(--color-teal-soft)]"
                    : isWrongPick ? "border-[#f0c7ae] bg-[color:var(--color-orange-soft)]"
                    : chosen ? "border-[color:var(--color-teal)] bg-[color:var(--color-surface)]"
                    : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] hover:border-[color:var(--color-teal)]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {graded && <p className="mt-2 text-[11px] leading-relaxed text-[color:var(--color-inksub)]">{p.explanation}</p>}
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        {!graded ? (
          <Button size="sm" onClick={() => { setGraded(true); onScore(correct, mcq.length); }}>
            Grade my answers
          </Button>
        ) : (
          <>
            <span className="text-sm font-bold text-[color:var(--color-teal-deep)]" role="status">
              {correct}/{mcq.length} correct {correct >= Math.ceil(mcq.length * 0.7) ? "· pass" : "· review the module"}
            </span>
            <Button variant="outline" size="sm" onClick={() => { setAnswers({}); setGraded(false); }}>Retry</Button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Tracker() {
  const [state, setState] = useState<TrackerState>(emptyTracker());
  const [activeModule, setActiveModule] = useState<(typeof MODULES)[number]>("M1");
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setState(loadTracker(window.localStorage));
    const onChange = () => setState(loadTracker(window.localStorage));
    window.addEventListener("tracker-changed", onChange);
    return () => window.removeEventListener("tracker-changed", onChange);
  }, []);

  const progressByModule = useMemo(
    () => Object.fromEntries(MODULES.map((m) => [m, moduleProgress(state, m)])),
    [state],
  );

  const visitedCount = Object.keys(state.visited).length;
  const labsDone = Object.values(state.labs).filter((l) => l.done).length;
  const scenarios = state.game.scenariosPassed.length;
  const xpInfo = useMemo(() => deriveXp(state), [state]);
  const nextRankPct = xpInfo.nextAt > 0 ? Math.min(100, Math.round((xpInfo.xp / xpInfo.nextAt) * 100)) : 100;

  const doExport = () => download(`mastery-tracker-${new Date().toISOString().slice(0, 10)}.json`, exportTracker(state), "application/json");
  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const merged = importTracker(state, await file.text());
      setState(saveTracker(window.localStorage, merged));
      setNotice("Tracker imported and merged (newest timestamps win).");
    } catch (e) {
      setNotice((e as Error).message);
    }
  };
  const doReset = () => {
    setState(resetTrackerAndSave(window.localStorage));
    setNotice("Tracker reset. A fresh start is also a data point.");
  };

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Mastery tracker"
        title="Your progress, your browser, your data"
        sub="Visited pages, graded labs, quiz scores and StackTown scenarios — recorded in localStorage only. Export or import any time; nothing ever leaves this device."
      />

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={doExport}><Download size={14} aria-hidden="true" /> Export tracker (JSON)</Button>
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
          <Upload size={14} aria-hidden="true" /> Import tracker
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" aria-label="Choose a tracker export to import"
            onChange={(e) => { void doImport(e.target.files?.[0]); e.currentTarget.value = ""; }} />
        </Button>
        <Button variant="ghost" size="sm" className="text-[color:var(--color-orange-deep)]" onClick={doReset}>
          <RotateCcw size={14} aria-hidden="true" /> Reset tracker
        </Button>
        <Button variant="outline" size="sm" onClick={() => window.print()}><Printer size={14} aria-hidden="true" /> Print worksheets</Button>
        {notice && <span className="self-center text-xs text-[color:var(--color-teal-deep)]" role="status">{notice}</span>}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <CardTeal><div className="text-3xl font-bold text-[color:var(--color-teal-deep)]">{visitedCount}</div><p className="text-xs text-[color:var(--color-inksub)]">pages &amp; routes visited</p></CardTeal>
        <CardTeal><div className="text-3xl font-bold text-[color:var(--color-teal-deep)]">{labsDone}</div><p className="text-xs text-[color:var(--color-inksub)]">workbook labs ticked</p></CardTeal>
        <CardTeal><div className="text-3xl font-bold text-[color:var(--color-teal-deep)]">{scenarios}</div><p className="text-xs text-[color:var(--color-inksub)]">StackTown scenarios passed</p></CardTeal>
      </div>

      <Card className="border-l-4 border-l-[color:var(--color-orange)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--color-orange-soft)] text-[color:var(--color-orange-deep)]"><Sparkles size={20} aria-hidden="true" /></span>
            <div>
              <div className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">{xpInfo.rank}</div>
              <div className="text-xs text-[color:var(--color-inksub)]">{xpInfo.xp} XP {xpInfo.xp < xpInfo.nextAt && <>· {xpInfo.nextAt - xpInfo.xp} XP to <strong>{xpInfo.nextName}</strong></>}</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="font-[family-name:var(--font-num)] text-2xl font-bold text-[color:var(--color-orange-deep)]">{xpInfo.streak}</div>
              <div className="text-[10px] uppercase tracking-wider text-[color:var(--color-inksub)]">day streak</div>
            </div>
            <div className="w-40">
              <Progress value={nextRankPct} />
              <div className="mt-1 text-right text-[10px] text-[color:var(--color-inksub)]">XP earned from reading, labs, quizzes and StackTown</div>
            </div>
          </div>
        </div>
      </Card>

      <section>
        <h2 className="mb-4 font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)]">Module progress</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m) => {
            const prog = progressByModule[m] ?? { percent: 0, visited: 0, total: 0 };
            return (
              <Card key={m} className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <Badge tone="teal">{m}</Badge>
                  <span className="font-[family-name:var(--font-num)] text-xs text-[color:var(--color-inksub)]">{prog.percent}%</span>
                </div>
                <Progress value={prog.percent} />
                <p className="mt-2 text-[11px] text-[color:var(--color-inksub)]">
                  {prog.visited}/{prog.total} checkpoints · quiz {state.selfCheck[m]?.correct ?? 0}/{state.selfCheck[m]?.attempts ?? 0}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)]">Module quiz</h2>
          <div className="flex gap-1.5">
            {MODULES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setActiveModule(m)}
                aria-pressed={activeModule === m}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  activeModule === m ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal)] text-white" : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] text-[color:var(--color-inksub)]"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        <Card>
          <Quiz
            moduleId={activeModule}
            onScore={(correct, total) => {
              recordSelfCheck(window.localStorage, activeModule, correct >= Math.ceil(total * 0.7));
              window.dispatchEvent(new Event("tracker-changed"));
            }}
          />
        </Card>
      </section>

      <section className="print-worksheet">
        <div className="print-only mb-4">
          <h2 className="text-lg font-bold">Architecture Mastery — Worksheet: {activeModule}</h2>
          <p>Name: ______________________ · Date: ____________ · Target: 7/10 or better</p>
        </div>
        <div className="no-print mb-3 flex items-center gap-2">
          <FileText size={16} className="text-[color:var(--color-teal)]" aria-hidden="true" />
          <h2 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)]">Problem bank</h2>
          <Button variant="outline" size="sm" onClick={() => { void loadProblemBank().then((b) => download("problem-bank.json", JSON.stringify({ bank: b }, null, 2), "application/json")); }}>JSON</Button>
          <Button variant="outline" size="sm" onClick={() => { void loadProblemBank().then((b) => download("problem-bank.csv", toCsv(b), "text/csv")); }}>CSV</Button>
          <span className="text-xs text-[color:var(--color-inksub)]">60+ items · MCQ, short answer, debug challenges</span>
        </div>
        <p className="text-xs leading-relaxed text-[color:var(--color-inksub)]">
          Use Print worksheets for offline revision: the current module's questions, answer lines and your progress summary
          are laid out on printed pages (choose "Save as PDF" for a paperless copy). The full bank — with model answers and
          explanations — exports as JSON or CSV for your own flash-card pipeline.
        </p>
      </section>
    </div>
  );
}
