import { useEffect, useMemo, useState } from "react";
import { BookMarked, Check, Eye, Layers, RotateCcw, Search, Shuffle, ThumbsDown, ThumbsUp } from "lucide-react";
import { Badge, Card, Progress, SectionTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { GLOSSARY, GLOSSARY_CATEGORIES, type GlossaryTerm } from "../lib/glossary";
import { cn } from "../lib/utils";

type Mode = "browse" | "study";

/** SM-2-lite: 5 boxes. Right ⇒ promote, wrong ⇒ back to box 1. */
const BOXES_KEY = "archmastery.glossary-boxes.v1";

interface BoxState { [term: string]: number }

function loadBoxes(): BoxState {
  try {
    const raw = window.localStorage.getItem(BOXES_KEY);
    return raw ? (JSON.parse(raw) as BoxState) : {};
  } catch { return {}; }
}

function saveBoxes(b: BoxState): void {
  try { window.localStorage.setItem(BOXES_KEY, JSON.stringify(b)); } catch { /* quota */ }
}

const boxTone = (box: number) => (box === 0 ? "muted" : box <= 2 ? "orange" : "teal") as "muted" | "orange" | "teal";

function GlossaryCard({ term, box }: { term: GlossaryTerm; box: number }) {
  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-[color:var(--color-ink)]">{term.term}</h3>
        <Badge tone={boxTone(box)}>box {box || 1}/5</Badge>
      </div>
      <p className="mt-2 flex-1 text-xs leading-5 text-[color:var(--color-inksub)]">{term.def}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge tone="muted">{term.category}</Badge>
        {term.module && <Badge tone="teal">{term.module}</Badge>}
      </div>
    </Card>
  );
}

export default function Glossary() {
  const [mode, setMode] = useState<Mode>("browse");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [boxes, setBoxes] = useState<BoxState>(loadBoxes);
  const [flipped, setFlipped] = useState(false);
  const [studied, setStudied] = useState(0);

  useEffect(() => { saveBoxes(boxes); }, [boxes]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((t) =>
      (category === "All" || t.category === category) &&
      (q === "" || t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q)),
    );
  }, [query, category]);

  // study deck: prioritize low boxes, then alphabetical; cap at 12 per session
  const deck = useMemo(() => {
    return [...visible]
      .sort((a, b) => (boxes[a.term] ?? 0) - (boxes[b.term] ?? 0) || a.term.localeCompare(b.term))
      .slice(0, 12);
  }, [visible, boxes]);

  const current = deck[studied % Math.max(deck.length, 1)];
  const mastered = GLOSSARY.filter((t) => (boxes[t.term] ?? 0) >= 5).length;

  function grade(good: boolean) {
    if (!current) return;
    const term = current.term;
    setBoxes((b) => ({ ...b, [term]: good ? Math.min(5, (b[term] ?? 0) + 1) : 1 }));
    if (studied + 1 >= deck.length) {
      setStudied(0);
      setFlipped(false);
    } else {
      setStudied((s) => s + 1);
      setFlipped(false);
    }
  }

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Glossary & flashcards"
        title={`${GLOSSARY.length} terms, one shared language`}
        sub="Browse the course vocabulary, or switch to study mode for leitner-style flashcards — five boxes, wrong answers go back to box 1, progress stays in this browser."
      />

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Glossary mode">
        <Button variant={mode === "browse" ? "default" : "outline"} size="sm" onClick={() => setMode("browse")}>
          <BookMarked size={14} aria-hidden="true" /> Browse
        </Button>
        <Button variant={mode === "study" ? "default" : "outline"} size="sm" onClick={() => { setMode("study"); setStudied(0); setFlipped(false); }}>
          <Layers size={14} aria-hidden="true" /> Study (flashcards)
        </Button>
        <span className="ml-auto text-xs text-[color:var(--color-inksub)]">
          {mastered} mastered to box 5 · {GLOSSARY.length} terms total
        </span>
      </div>

      {mode === "browse" && (
        <>
          <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search size={15} className="absolute left-3 top-2.5 text-[color:var(--color-inksub)]" aria-hidden="true" />
              <input
                id="glossary-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search terms and definitions…"
                aria-label="Search glossary"
                className="w-full rounded-xl border border-[color:var(--color-line)] bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <select
              id="glossary-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-[color:var(--color-line)] bg-white p-2 text-sm"
            >
              <option value="All">All categories</option>
              {GLOSSARY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <p className="text-xs text-[color:var(--color-inksub)]">{visible.length} term{visible.length === 1 ? "" : "s"}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((t) => <GlossaryCard key={t.term} term={t} box={boxes[t.term] ?? 0} />)}
          </div>
        </>
      )}

      {mode === "study" && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs text-[color:var(--color-inksub)]">
            <span>Card {(studied % Math.max(deck.length, 1)) + 1} of this deck · deck of {deck.length}</span>
            <span>{deck.filter((t) => (boxes[t.term] ?? 0) === 0).length} unseen</span>
          </div>
          <Progress value={deck.length ? (studied / deck.length) * 100 : 0} />
          {current && (
            <Card
              className={cn(
                "grid min-h-64 cursor-pointer place-items-center p-8 text-center transition-colors",
                flipped ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]" : "border-[color:var(--color-line)]",
              )}
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              aria-label={flipped ? `Definition of ${current.term}` : "Reveal the definition"}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped((f) => !f); } }}
            >
              {!flipped ? (
                <div>
                  <Badge tone="muted">{current.category}</Badge>
                  <h2 className="mt-4 font-[family-name:var(--font-heading)] text-2xl font-bold text-[color:var(--color-teal-deep)]">{current.term}</h2>
                  <p className="mt-3 inline-flex items-center gap-1 text-xs text-[color:var(--color-inksub)]"><Eye size={13} aria-hidden="true" /> Click to reveal the definition</p>
                </div>
              ) : (
                <div>
                  <p className="text-base leading-7">{current.def}</p>
                  <Badge tone="teal">{current.term}</Badge>
                </div>
              )}
            </Card>
          )}
          <div className="flex items-center justify-center gap-3">
            <Button variant="outline" onClick={() => grade(false)} aria-label="Mark as still learning">
              <ThumbsDown size={15} aria-hidden="true" /> Still learning
            </Button>
            <Button onClick={() => grade(true)} aria-label="Mark as known">
              <ThumbsUp size={15} aria-hidden="true" /> I know this
            </Button>
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-[color:var(--color-inksub)]">
            <button type="button" className="inline-flex items-center gap-1 underline underline-offset-2" onClick={() => { setStudied(0); setFlipped(false); }}>
              <RotateCcw size={12} aria-hidden="true" /> Restart deck
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1 underline underline-offset-2"
              onClick={() => {
                setBoxes({});
              }}
            >
              <Shuffle size={12} aria-hidden="true" /> Reset all boxes
            </button>
          </div>
          <p className="text-center text-[11px] leading-4 text-[color:var(--color-inksub)]">
            <Check size={11} className="mr-1 inline" aria-hidden="true" />
            Leitner boxes: “I know this” promotes the card (box 1→5); “still learning” resets it to box 1, so it returns first next session.
          </p>
        </div>
      )}
    </div>
  );
}
