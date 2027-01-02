import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Brain, CheckCircle2, RotateCcw, Timer as TimerIcon, XCircle, Zap } from "lucide-react";
import { Badge, Card, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { QUIZ_BANK, type QuizCategory, type QuizQuestion } from "../lib/quizBank";
import { cn } from "../lib/utils";

type Question = QuizQuestion & { source: "arena" | "course" };

const CATEGORIES: Array<QuizCategory | "All" | "Course bank"> = [
  "All", "Principles", "Patterns", "Distributed systems", "Data", "Delivery & ops", "Security", "AI-era systems", "API & contracts", "Ops & reliability", "Course bank",
];

const ARENA_KEY = "archmastery.arena.v1";
const QUESTION_SECONDS = 30;

interface ArenaStats {
  played: number;
  correct: number;
  bestStreak: number;
  bestScore: number;
}

function loadStats(): ArenaStats {
  try {
    const raw = window.localStorage.getItem(ARENA_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<ArenaStats>;
      return { played: p.played ?? 0, correct: p.correct ?? 0, bestStreak: p.bestStreak ?? 0, bestScore: p.bestScore ?? 0 };
    }
  } catch { /* fresh */ }
  return { played: 0, correct: 0, bestStreak: 0, bestScore: 0 };
}

function saveStats(s: ArenaStats): void {
  try { window.localStorage.setItem(ARENA_KEY, JSON.stringify(s)); } catch { /* quota */ }
}

function buildDeck(category: string): Question[] {
  let pool: Question[];
  if (category === "Course bank") {
    // The course bank loads async; the Quiz route preloads it before starting a game.
    return [];
  }
  pool = QUIZ_BANK.filter((q) => category === "All" || q.category === category).map((q) => ({ ...q, source: "arena" as const }));
  // shuffle, take 10
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = pool[i];
    const b = pool[j];
    if (a !== undefined && b !== undefined) {
      pool[i] = b;
      pool[j] = a;
    }
  }
  return pool.slice(0, 10);
}

type Phase = "menu" | "playing" | "answered" | "done";

export default function Quiz() {
  const [stats, setStats] = useState<ArenaStats>(loadStats);
  const [phase, setPhase] = useState<Phase>("menu");
  const [category, setCategory] = useState<string>("All");
  const [timed, setTimed] = useState(true);
  const [deck, setDeck] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreakRun, setBestStreakRun] = useState(0);

  const question = deck[index];

  // Timer tick while a question is live
  useEffect(() => {
    if (phase !== "playing" || !timed) return;
    setSecondsLeft(QUESTION_SECONDS);
    const iv = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(iv);
          setPhase((p) => {
            if (p !== "playing") return p;
            setTimedOut(true);
            setStreak(0);
            return "answered";
          });
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(iv);
  }, [phase, index, timed]);

  const score = useMemo(() => {
    const base = correct * 100;
    const bonus = bestStreakRun * 25;
    return base + bonus;
  }, [correct, bestStreakRun]);

  function start(cat: string) {
    setCategory(cat);
    if (cat === "Course bank") {
      void (async () => {
        const { loadProblemBank } = await import("../lib/problemBank");
        const bank = await loadProblemBank();
        const mcq = bank
          .filter((p) => p.type === "mcq" && p.options && p.answer !== undefined)
          .map((p) => ({
            id: p.id, category: "Course bank" as QuizCategory, difficulty: p.difficulty,
            prompt: p.prompt, options: p.options ?? [], answer: p.answer ?? 0, explanation: p.explanation,
            source: "course" as const,
          }));
        const shuffled = [...mcq].sort(() => Math.random() - 0.5).slice(0, 10);
        setDeck(shuffled);
        resetRun();
      })();
      return;
    }
    setDeck(buildDeck(cat));
    resetRun();
  }

  function resetRun() {
    setPhase("playing");
    setIndex(0);
    setPicked(null);
    setTimedOut(false);
    setCorrect(0);
    setStreak(0);
    setBestStreakRun(0);
  }

  function pick(i: number) {
    if (phase !== "playing" || !question) return;
    setPicked(i);
    setTimedOut(false);
    const good = i === question.answer;
    if (good) {
      setCorrect((c) => c + 1);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreakRun((b) => Math.max(b, nextStreak));
    } else {
      setStreak(0);
    }
    setPhase("answered");
  }

  function next() {
    if (index + 1 >= deck.length) {
      const finalScore = correct * 100 + bestStreakRun * 25;
      const nextStats: ArenaStats = {
        played: stats.played + 1,
        correct: stats.correct + correct,
        bestStreak: Math.max(stats.bestStreak, bestStreakRun),
        bestScore: Math.max(stats.bestScore, finalScore),
      };
      setStats(nextStats);
      saveStats(nextStats);
      setPhase("done");
      return;
    }
    setIndex((i) => i + 1);
    setPicked(null);
    setTimedOut(false);
    setPhase("playing");
  }

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Quiz arena"
        title="Prove the instincts"
        sub="Ten questions, streak bonuses, a 30-second timer and an explanation for every answer. The arena bank covers the field guide; the course bank pulls the module quizzes from the shipped problem bank."
      />

      {phase === "menu" && (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card>
            <h2 className="flex items-center gap-2 font-semibold"><Brain size={18} className="text-[color:var(--color-teal)]" aria-hidden="true" /> Choose your battleground</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors",
                    category === c
                      ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal)] text-white"
                      : "border-[color:var(--color-line)] bg-[color:var(--color-surface2)] text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
            <label className="mt-5 flex items-center gap-2 text-sm">
              <input id="timed-mode" type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} className="h-4 w-4 accent-[color:var(--color-teal)]" />
              <span>Timed mode — 30 seconds per question</span>
            </label>
            <Button size="lg" className="mt-5" onClick={() => start(category)}>
              <Zap size={16} aria-hidden="true" /> Start the round
            </Button>
            <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">
              {category === "Course bank"
                ? "Course-bank rounds draw from the module problem bank (M1–M6) shipped with the course."
                : `${QUIZ_BANK.filter((q) => category === "All" || q.category === category).length} questions available in this category.`}
            </p>
          </Card>
          <Card className="border-l-4 border-l-[color:var(--color-teal)]">
            <h2 className="flex items-center gap-2 font-semibold"><Award size={18} className="text-[color:var(--color-orange)]" aria-hidden="true" /> Your record</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[color:var(--color-inksub)]">Rounds played</dt><dd className="font-[family-name:var(--font-num)] font-bold">{stats.played}</dd></div>
              <div className="flex justify-between"><dt className="text-[color:var(--color-inksub)]">Answers correct</dt><dd className="font-[family-name:var(--font-num)] font-bold">{stats.correct}</dd></div>
              <div className="flex justify-between"><dt className="text-[color:var(--color-inksub)]">Best streak</dt><dd className="font-[family-name:var(--font-num)] font-bold">{stats.bestStreak}</dd></div>
              <div className="flex justify-between"><dt className="text-[color:var(--color-inksub)]">Best score</dt><dd className="font-[family-name:var(--font-num)] font-bold">{stats.bestScore}</dd></div>
            </dl>
            <p className="mt-3 text-[11px] leading-4 text-[color:var(--color-inksub)]">Stored in this browser only — like everything in the portal.</p>
          </Card>
        </div>
      )}

      {(phase === "playing" || phase === "answered") && question && (
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 flex items-center justify-between text-xs text-[color:var(--color-inksub)]">
            <span>Question {index + 1} / {deck.length} · {question.category}</span>
            <span className="flex items-center gap-3">
              {streak >= 2 && <span className="font-semibold text-[color:var(--color-orange)]">🔥 streak ×{streak}</span>}
              {timed && phase === "playing" && (
                <span className={cn("font-[family-name:var(--font-num)] font-bold", secondsLeft <= 5 ? "text-red-600" : "text-[color:var(--color-ink)]")}>{secondsLeft}s</span>
              )}
            </span>
          </div>
          {timed && (
            <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[color:var(--color-surface2)]">
              <div className={cn("h-full rounded-full transition-all duration-1000", secondsLeft <= 5 ? "bg-red-500" : "bg-[color:var(--color-teal)]")} style={{ width: `${(secondsLeft / QUESTION_SECONDS) * 100}%` }} />
            </div>
          )}
          <Card>
            <h2 className="text-lg font-semibold leading-snug">{question.prompt}</h2>
            <div className="mt-4 space-y-2" role="group" aria-label="Answer options">
              {question.options.map((opt, i) => {
                const isAnswer = i === question.answer;
                const isPicked = i === picked;
                const revealed = phase === "answered";
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={revealed}
                    onClick={() => pick(i)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
                      revealed && isAnswer && "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)] font-semibold",
                      revealed && isPicked && !isAnswer && "border-red-400 bg-red-50",
                      !revealed && "border-[color:var(--color-line)] bg-white hover:border-[color:var(--color-teal)]",
                      revealed && !isAnswer && !isPicked && "border-[color:var(--color-line)] opacity-60",
                    )}
                  >
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-[color:var(--color-line)] font-[family-name:var(--font-num)] text-xs font-bold">{String.fromCharCode(65 + i)}</span>
                    <span className="min-w-0 flex-1">{opt}</span>
                    {revealed && isAnswer && <CheckCircle2 size={18} className="shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />}
                    {revealed && isPicked && !isAnswer && <XCircle size={18} className="shrink-0 text-red-500" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {phase === "answered" && (
              <div className="mt-5 rounded-xl bg-[color:var(--color-surface2)] p-4">
                <div className="mb-1 flex items-center gap-2">
                  {timedOut ? <XCircle size={15} className="text-red-500" aria-hidden="true" /> : picked === question.answer ? <CheckCircle2 size={15} className="text-[color:var(--color-teal)]" aria-hidden="true" /> : <XCircle size={15} className="text-red-500" aria-hidden="true" />}
                  <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">
                    {timedOut ? "Time's up" : picked === question.answer ? "Correct" : "Not quite"}
                  </span>
                </div>
                <p className="text-sm leading-6">{question.explanation}</p>
                <Button className="mt-4" onClick={next}>
                  {index + 1 >= deck.length ? "See results" : "Next question"} <ArrowRight size={15} aria-hidden="true" />
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {phase === "done" && (
        <div className="mx-auto max-w-xl">
          <Card className="border-l-4 border-l-[color:var(--color-teal)] text-center">
            <Badge tone="teal">Round complete</Badge>
            <p className="mt-4 font-[family-name:var(--font-num)] text-5xl font-bold text-[color:var(--color-teal-deep)]">{score}</p>
            <p className="mt-1 text-sm text-[color:var(--color-inksub)]">{correct} / {deck.length} correct · best streak ×{bestStreakRun}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => start(category)}><RotateCcw size={15} aria-hidden="true" /> Play again</Button>
              <Button variant="outline" onClick={() => setPhase("menu")}>Change category</Button>
            </div>
          </Card>
          <Card className="mt-4">
            <h2 className="text-sm font-semibold">Keep going</h2>
            <p className="mt-2 text-sm leading-6 text-[color:var(--color-inksub)]">
              Wrong answers are the syllabus: chase each explanation back to its source — the <Link className="underline decoration-[color:var(--color-teal)] underline-offset-2" to="/architecture">field guide</Link>, the <Link className="underline decoration-[color:var(--color-teal)] underline-offset-2" to="/glossary">glossary</Link>, or the <Link className="underline decoration-[color:var(--color-teal)] underline-offset-2" to="/cases">case studies</Link>.
            </p>
          </Card>
        </div>
      )}

      {phase === "playing" && !question && category === "Course bank" && (
        <p className="py-12 text-center text-sm text-[color:var(--color-inksub)]"><TimerIcon size={16} className="mr-2 inline" aria-hidden="true" />Loading the course problem bank…</p>
      )}
    </div>
  );
}
