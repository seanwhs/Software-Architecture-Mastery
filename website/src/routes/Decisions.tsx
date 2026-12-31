import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, CheckCircle2, GitBranch, Info, RotateCcw } from "lucide-react";
import { Badge, Card, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { DECISION_TREES, type DecisionEntry, type DecisionLeaf } from "../lib/decisions";
import { topicById } from "../lib/architectureTopics";
import { cn } from "../lib/utils";

/** Heuristic: link decision outcomes to related field-guide topics by name match. */
function relatedTopics(leaf: DecisionLeaf) {
  const verdict = leaf.verdict.toLowerCase();
  const matches: Array<{ id: string; title: string }> = [];
  for (const word of ["modular monolith", "microservices", "caching", "sharding", "resilience", "cqrst", "cqrs", "event sourcing", "outbox", "idempotency", "observability", "security", "api"]) {
    if (verdict.includes(word)) {
      const topic = topicById(word === "caching" ? "caching-strategies" : word);
      if (topic && !matches.some((m) => m.id === topic.id)) matches.push({ id: topic.id, title: topic.title });
    }
  }
  return matches.slice(0, 3);
}

function TreeRunner({ treeId, onExit }: { treeId: string; onExit: () => void }) {
  const tree = DECISION_TREES.find((t) => t.id === treeId)!;
  const [currentId, setCurrentId] = useState(tree.root);
  const [history, setHistory] = useState<Array<{ from: string; choice: string }>>([]);

  const entry: DecisionEntry | undefined = useMemo(
    () => tree.entries.find((e) => e.id === currentId),
    [tree, currentId],
  );

  function choose(nextId: string, label: string) {
    setHistory((h) => [...h, { from: currentId, choice: label }]);
    setCurrentId(nextId);
  }

  function back() {
    const last = history[history.length - 1];
    if (!last) return;
    setHistory((h) => h.slice(0, -1));
    setCurrentId(last.from);
  }

  function restart() {
    setCurrentId(tree.root);
    setHistory([]);
  }

  if (!entry) return null;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-teal-deep)] underline underline-offset-2">
          <ArrowLeft size={15} aria-hidden="true" /> All decision guides
        </button>
        <div className="flex items-center gap-2 text-xs text-[color:var(--color-inksub)]">
          {history.length > 0 && (
            <button type="button" onClick={back} className="inline-flex items-center gap-1 rounded-full border border-[color:var(--color-line)] px-2.5 py-1 font-semibold hover:border-[color:var(--color-teal)]">
              <ArrowLeft size={12} aria-hidden="true" /> Back
            </button>
          )}
          <button type="button" onClick={restart} className="inline-flex items-center gap-1 rounded-full border border-[color:var(--color-line)] px-2.5 py-1 font-semibold hover:border-[color:var(--color-teal)]">
            <RotateCcw size={12} aria-hidden="true" /> Restart
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {history.map((h, i) => (
            <span key={i} className="rounded-full bg-[color:var(--color-surface2)] px-2.5 py-1 text-[11px] font-semibold text-[color:var(--color-inksub)]">{h.choice}</span>
          ))}
        </div>
      )}

      {entry.kind === "question" ? (
        <Card>
          <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-teal)]">{tree.kicker}</div>
          <h2 className="mt-1 font-[family-name:var(--font-heading)] text-xl font-bold leading-snug">{entry.question}</h2>
          {entry.hint && (
            <p className="mt-2 inline-flex items-start gap-1.5 rounded-lg bg-[color:var(--color-surface2)] px-3 py-2 text-xs leading-5 text-[color:var(--color-inksub)]">
              <Info size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> {entry.hint}
            </p>
          )}
          <div className="mt-4 space-y-2">
            {entry.options.map((o, i) => (
              <button
                key={i}
                type="button"
                onClick={() => choose(o.next, o.label)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-[color:var(--color-line)] bg-white px-4 py-3 text-left text-sm transition-colors hover:border-[color:var(--color-teal)]"
              >
                <span>
                  <span className="font-semibold">{o.label}</span>
                  {o.note && <span className="block text-xs text-[color:var(--color-inksub)]">{o.note}</span>}
                </span>
                <GitBranch size={15} className="shrink-0 text-[color:var(--color-inksub)]" aria-hidden="true" />
              </button>
            ))}
          </div>
        </Card>
      ) : (
        <Card className={cn(
          entry.tone === "good" && "border-l-4 border-l-[color:var(--color-teal)]",
          entry.tone === "caution" && "border-l-4 border-l-[color:var(--color-orange)]",
          entry.tone === "neutral" && "border-l-4 border-l-[color:var(--color-line)]",
        )}>
          <div className="flex items-center gap-2">
            {entry.tone === "good" ? <CheckCircle2 size={18} className="text-[color:var(--color-teal)]" aria-hidden="true" /> : <AlertTriangle size={18} className="text-[color:var(--color-orange)]" aria-hidden="true" />}
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[color:var(--color-inksub)]">Recommendation</div>
          </div>
          <h2 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[color:var(--color-teal-deep)]">{entry.verdict}</h2>
          <ul className="mt-4 space-y-2">
            {entry.reasons.map((r, i) => (
              <li key={i} className="flex gap-2 text-sm leading-6"><CheckCircle2 size={15} className="mt-1 shrink-0 text-[color:var(--color-teal)]" aria-hidden="true" />{r}</li>
            ))}
          </ul>
          {entry.cautions && (
            <div className="mt-5 rounded-xl bg-[color:var(--color-orange-soft)] p-4">
              <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[color:var(--color-orange-deep)]">Trade-offs to accept</div>
              <ul className="space-y-1.5">
                {entry.cautions.map((c, i) => <li key={i} className="flex gap-2 text-sm leading-6"><AlertTriangle size={14} className="mt-1 shrink-0 text-[color:var(--color-orange-deep)]" aria-hidden="true" />{c}</li>)}
              </ul>
            </div>
          )}
          {relatedTopics(entry).length > 0 && (
            <div className="mt-5">
              <div className="mb-1.5 text-xs font-semibold text-[color:var(--color-inksub)]">Deepen with the field guide:</div>
              <div className="flex flex-wrap gap-1.5">
                {relatedTopics(entry).map((t) => (
                  <Link key={t.id} to={`/architecture?topic=${t.id}`} className="rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-teal-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[color:var(--color-teal-deep)] hover:border-[color:var(--color-teal)]">
                    {t.title}
                  </Link>
                ))}
              </div>
            </div>
          )}
          <Button variant="outline" className="mt-5" onClick={restart}><RotateCcw size={14} aria-hidden="true" /> Run it again</Button>
        </Card>
      )}
    </div>
  );
}

export default function Decisions() {
  const [running, setRunning] = useState<string | null>(null);

  if (running) return (
    <div className="space-y-8">
      <TreeRunner treeId={running} onExit={() => setRunning(null)} />
    </div>
  );

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Decision guides"
        title="Walk the trade-offs, not the hype"
        sub="Three interactive decision trees built from the course's reasoning: answer honestly and get a recommendation with its reasons and its costs. There is no 'it depends' exit — the point is to see which dependencies matter."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {DECISION_TREES.map((t) => (
          <button key={t.id} type="button" onClick={() => setRunning(t.id)} className="group text-left">
            <Card className="h-full border-l-4 border-l-[color:var(--color-teal)] transition-shadow group-hover:shadow-md">
              <Badge tone="teal">{t.kicker}</Badge>
              <h2 className="mt-3 font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">{t.title}</h2>
              <p className="mt-2 text-xs leading-5 text-[color:var(--color-inksub)]">{t.intro}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[color:var(--color-teal)]">Start the walkthrough →</span>
            </Card>
          </button>
        ))}
      </div>
      <Card className="bg-[color:var(--color-surface2)]">
        <p className="text-sm leading-6 text-[color:var(--color-inksub)]">
          These trees compress Chapters 3, 5 and 6 of the book into a conversational form. They are teaching tools, not substitutes for an ADR — record the outcome and the reasoning in your own decision log.
        </p>
      </Card>
    </div>
  );
}
