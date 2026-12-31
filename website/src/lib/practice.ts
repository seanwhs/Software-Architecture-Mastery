/** Practice engine helpers — countdown timer, local notes, rubric scoring. Pure + hook, no JSX. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const NOTES_KEY = "archmastery.practice-notes.v1";

type NoteStore = Record<string, string>;

function loadStore(): NoteStore {
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (raw) return JSON.parse(raw) as NoteStore;
  } catch { /* fresh */ }
  return {};
}

function persist(store: NoteStore): void {
  try { window.localStorage.setItem(NOTES_KEY, JSON.stringify(store)); } catch { /* quota */ }
}

export function loadNotes(id: string): string {
  return loadStore()[id] ?? "";
}

export function saveNotes(id: string, text: string): void {
  const store = loadStore();
  if (text) store[id] = text; else delete store[id];
  persist(store);
}

/** Countdown in seconds with start/pause/reset; auto-stops at zero. */
export function useCountdown(minutes: number, resetSignal: string) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const secondsLeftRef = useRef(secondsLeft);
  secondsLeftRef.current = secondsLeft;

  useEffect(() => {
    setSecondsLeft(minutes * 60);
    setRunning(false);
  }, [minutes, resetSignal]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      if (secondsLeftRef.current <= 1) {
        setSecondsLeft(0);
        setRunning(false);
      } else setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const reset = useCallback(() => { setSecondsLeft(minutes * 60); setRunning(false); }, [minutes]);
  return { secondsLeft, running, setRunning, reset };
}

export function fmtClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Rubric scoring: each item scored 0 (not covered) / 1 (partial) / 2 (fully). Weighted by importance. */
export interface RubricScore { pct: number; verdict: string; tone: "good" | "warn" | "neutral" }

export function scoreRubric(scores: number[], weights: number[]): RubricScore {
  const max = weights.reduce((s, w) => s + w * 2, 0);
  const got = weights.reduce((s, w, i) => s + w * (scores[i] ?? 0), 0);
  const pct = max > 0 ? Math.round((got / max) * 100) : 0;
  const verdict =
    pct >= 85 ? { verdict: "Design defended — you covered the decisive criteria with depth.", tone: "good" as const }
    : pct >= 60 ? { verdict: "Solid core — the gaps below are where an interviewer or reviewer would push.", tone: "warn" as const }
    : { verdict: "Skeleton present — walk the rubric again and fill the uncovered criteria deliberately.", tone: "neutral" as const };
  return { pct, ...verdict };
}

/** Persist a rubric score for a practice item. */
const SCORE_KEY = "archmastery.practice-scores.v1";

export function saveScore(id: string, pct: number): void {
  try {
    const raw = window.localStorage.getItem(SCORE_KEY);
    const store = raw ? (JSON.parse(raw) as Record<string, { pct: number; at: string }>) : {};
    store[id] = { pct, at: new Date().toISOString() };
    window.localStorage.setItem(SCORE_KEY, JSON.stringify(store));
  } catch { /* quota */ }
}

export function allScores(): Record<string, { pct: number; at: string }> {
  try {
    const raw = window.localStorage.getItem(SCORE_KEY);
    return raw ? JSON.parse(raw) as Record<string, { pct: number; at: string }> : {};
  } catch { return {}; }
}

/** Markdown export of a practice session (notes + rubric). */
export function buildSessionMarkdown(title: string, minutes: number, notes: string, rubricLines: string[], pct: number | null): string {
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
  return [
    `# ${title}`,
    ``,
    `- Timebox: ${minutes} min`,
    `- Practiced: ${stamp}`,
    pct !== null ? `- Self-scored: ${pct}% of weighted rubric` : "- Self-scored: (not scored)",
    ``,
    `## Notes`,
    ``,
    notes.trim() || "_(no notes captured)_",
    ``,
    rubricLines.length ? `## Rubric self-assessment` : "",
    ...rubricLines.map((l) => `- ${l}`),
  ].filter((l) => l !== "").join("\n") + "\n";
}

export function usePractice(id: string, minutes: number): { notes: string; setNotes: (t: string) => void; countdown: ReturnType<typeof useCountdown> } {
  const countdown = useCountdown(minutes, id);
  const [notes, setNotesState] = useState(() => loadNotes(id));
  const saveTimer = useRef<number | null>(null);
  const setNotes = useCallback((t: string) => {
    setNotesState(t);
    if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => saveNotes(id, t), 400);
  }, [id]);
  return useMemo(() => ({ notes, setNotes, countdown }), [notes, setNotes, countdown]);
}
