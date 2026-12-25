/** Problem bank loading + JSON/CSV export (master prompt §4.8). */
import { withBase } from "./utils";

export interface Problem {
  id: string;
  module: string;
  type: "mcq" | "short" | "debug";
  difficulty: "easy" | "medium" | "hard";
  prompt: string;
  options?: string[];
  answer?: number;
  answerText?: string;
  explanation: string;
}

let bankCache: Problem[] | null = null;

export async function loadProblemBank(): Promise<Problem[]> {
  if (bankCache) return bankCache;
  const res = await fetch(withBase("data/problem-bank.json"));
  if (!res.ok) throw new Error(`Problem bank unavailable (HTTP ${res.status})`);
  const json = (await res.json()) as { bank: Problem[] };
  bankCache = json.bank;
  return bankCache;
}

export function problemsForModule(bank: Problem[], moduleId: string): Problem[] {
  return bank.filter((p) => p.module === moduleId);
}

export function toCsv(problems: Problem[]): string {
  const esc = (s: string) => `"${s.replace(/"/g, '""').replace(/\r?\n/g, " ")}"`;
  const head = "id,module,type,difficulty,prompt,options,answer,explanation";
  const rows = problems.map((p) => {
    const answerText = p.answer !== undefined ? p.options?.[p.answer] ?? "" : p.answerText ?? "";
    return [
      p.id, p.module, p.type, p.difficulty, esc(p.prompt),
      esc((p.options ?? []).join(" | ")),
      esc(answerText),
      esc(p.explanation),
    ].join(",");
  });
  return [head, ...rows].join("\n");
}

export function download(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
