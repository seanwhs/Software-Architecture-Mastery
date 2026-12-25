/**
 * Mastery tracker — localStorage only (master prompt §4.8).
 * Pure functions over an injected storage so the shipped module can be
 * round-trip tested in Node by checks/check-tracker.mjs.
 */
export const TRACKER_KEY = "archmastery.tracker.v1";

export interface LabRecord { done: boolean; at: string }
export interface SelfCheckRecord { correct: number; attempts: number }
export interface TrackerState {
  version: 1;
  visited: Record<string, string>;
  labs: Record<string, LabRecord>;
  selfCheck: Record<string, SelfCheckRecord>;
  game: { scenariosPassed: string[]; at?: string };
  updatedAt: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function emptyTracker(now = new Date().toISOString()): TrackerState {
  return { version: 1, visited: {}, labs: {}, selfCheck: {}, game: { scenariosPassed: [] }, updatedAt: now };
}

function safeParse(raw: string | null): unknown {
  if (!raw) return null;
  try { return JSON.parse(raw) as unknown; } catch { return null; }
}

export function loadTracker(storage: StorageLike): TrackerState {
  const parsed = safeParse(storage.getItem(TRACKER_KEY)) as Partial<TrackerState> | null;
  if (!parsed || parsed.version !== 1) return emptyTracker();
  return {
    version: 1,
    visited: parsed.visited ?? {},
    labs: parsed.labs ?? {},
    selfCheck: parsed.selfCheck ?? {},
    game: parsed.game?.scenariosPassed ? parsed.game : { scenariosPassed: [] },
    updatedAt: parsed.updatedAt ?? new Date().toISOString(),
  };
}

export function saveTracker(storage: StorageLike, state: TrackerState): TrackerState {
  const next = { ...state, updatedAt: new Date().toISOString() };
  try { storage.setItem(TRACKER_KEY, JSON.stringify(next)); } catch { /* quota: keep in-memory state */ }
  return next;
}

export function resetTrackerAndSave(storage: StorageLike): TrackerState {
  return saveTracker(storage, emptyTracker());
}

function touch(storage: StorageLike, mutate: (t: TrackerState) => TrackerState): TrackerState {
  const next = mutate(loadTracker(storage));
  return saveTracker(storage, next);
}

export function markVisited(storage: StorageLike, path: string): TrackerState {
  return touch(storage, (t) => ({ ...t, visited: { ...t.visited, [path]: new Date().toISOString() } }));
}

export function markLab(storage: StorageLike, labId: string, done = true): TrackerState {
  return touch(storage, (t) => ({
    ...t, labs: { ...t.labs, [labId]: { done, at: new Date().toISOString() } },
  }));
}

export function recordSelfCheck(storage: StorageLike, moduleId: string, correct: boolean): TrackerState {
  return touch(storage, (t) => {
    const prev = t.selfCheck[moduleId] ?? { correct: 0, attempts: 0 };
    return {
      ...t,
      selfCheck: {
        ...t.selfCheck,
        [moduleId]: { correct: prev.correct + (correct ? 1 : 0), attempts: prev.attempts + 1 },
      },
    };
  });
}

export function recordScenario(storage: StorageLike, scenarioId: string): TrackerState {
  return touch(storage, (t) => ({
    ...t,
    game: t.game.scenariosPassed.includes(scenarioId)
      ? t.game
      : { scenariosPassed: [...t.game.scenariosPassed, scenarioId], at: new Date().toISOString() },
  }));
}

/** Merge an imported state into the current one; newest timestamp wins per field. */
export function mergeTracker(current: TrackerState, incoming: TrackerState): TrackerState {
  const newer = (a?: string, b?: string) => (!b || (a ?? "") >= b ? a : b);
  const merged: TrackerState = {
    version: 1,
    visited: { ...current.visited, ...incoming.visited },
    labs: { ...current.labs, ...incoming.labs },
    selfCheck: { ...current.selfCheck },
    game: {
      scenariosPassed: [...new Set([...current.game.scenariosPassed, ...incoming.game.scenariosPassed])],
    },
    updatedAt: new Date().toISOString(),
  };
  for (const [k, v] of Object.entries(incoming.selfCheck)) {
    const c = merged.selfCheck[k] ?? { correct: 0, attempts: 0 };
    merged.selfCheck[k] = {
      correct: Math.max(c.correct, v.correct),
      attempts: Math.max(c.attempts, v.attempts),
    };
  }
  merged.updatedAt = newer(current.updatedAt, incoming.updatedAt) ?? merged.updatedAt;
  return merged;
}

export function exportTracker(state: TrackerState): string {
  return JSON.stringify(state, null, 2);
}

export function importTracker(current: TrackerState, json: string): TrackerState {
  const parsed = safeParse(json) as Partial<TrackerState> | null;
  if (!parsed || parsed.version !== 1) throw new Error("Not an Architecture Mastery tracker export (version 1 expected).");
  return mergeTracker(current, {
    version: 1,
    visited: parsed.visited ?? {},
    labs: parsed.labs ?? {},
    selfCheck: parsed.selfCheck ?? {},
    game: parsed.game?.scenariosPassed ? parsed.game : { scenariosPassed: [] },
    updatedAt: parsed.updatedAt ?? "",
  });
}

const MODULE_PATH_PREFIXES: Record<string, string[]> = {
  M1: ["/books/ch01", "/books/ch02", "/books/ch03", "/books/wb-m1"],
  M2: ["/books/ch04", "/books/wb-m2", "/tutorials/part-01"],
  M3: ["/books/ch05", "/books/wb-m3", "/tutorials/part-02", "/tutorials/part-03", "/tutorials/part-04"],
  M4: ["/books/ch06", "/books/wb-m4", "/tutorials/part-05"],
  M5: ["/books/ch07", "/books/wb-m5", "/tutorials/part-06"],
  M6: ["/books/ch08", "/books/ch09", "/books/ch10", "/books/wb-m6", "/lab", "/game"],
};

/** Module progress in percent from visited paths + graded labs + quiz scores. */
export function moduleProgress(state: TrackerState, moduleId: string): { percent: number; visited: number; total: number } {
  const prefixes = MODULE_PATH_PREFIXES[moduleId] ?? [];
  const visited = prefixes.filter((p) => state.visited[p]).length;
  const labIds = prefixes.filter((p) => p.startsWith("/books/wb-"));
  const labsDone = labIds.filter((p) => state.labs[p]?.done).length;
  const quiz = state.selfCheck[moduleId];
  const quizScore = quiz && quiz.attempts > 0 ? Math.min(quiz.correct / Math.max(quiz.attempts, 1), 1) : 0;
  const total = prefixes.length + 1; // + quiz
  const score = visited + labsDone + quizScore * (labIds.length ? 1 : 0);
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  return { percent: Math.min(percent, 100), visited, total };
}
