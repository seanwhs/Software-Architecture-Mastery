import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { marked } from "marked";
import { Badge, Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { DOCUMENT_MANIFEST, fetchDocument, splitSegments, tocFromMarkdown, withHeadingIds, type DocMeta, type DocKind } from "../lib/content";
import { loadTracker, markLab } from "../lib/tracker";
import { CheckCircle2 } from "lucide-react";
import { highlightHtml, ensureHighlightTheme } from "../lib/highlight";
import { withBase } from "../lib/utils";
import type { DocumentSegment } from "../lib/content";

type RigorMode = "applied" | "analytical" | "deep";

const RIGOR_ORDER: Record<RigorMode, number> = { applied: 0, analytical: 1, deep: 2 };
const KIND_LABEL: Record<DocKind, string> = {
  book: "Main book",
  workbook: "Companion workbook",
  tutorial: "Tutorial",
  guide: "Guide",
  essay: "Field note",
};

export function RenderMarkdown({ md, rigor }: { md: string; rigor: RigorMode }) {
  const segments = useMemo(() => splitSegments(md), [md]);
  const parts = useMemo(() => {
    const out: DocumentSegment[] = segments.map((seg) => ({
      type: seg.type === "box" ? "rigor" : "html",
      html: seg.type === "box" ? "" : withHeadingIds(highlightHtml(marked.parse(seg.body, { async: false }) as string)),
      rigor: seg.kind as DocumentSegment["rigor"],
      title: seg.title,
    }));
    return out;
  }, [segments]);

  return (
    <div className="prose-course">
      {parts.map((seg, i) => {
        if (seg.type === "rigor") {
          const bodyHtml = highlightHtml(marked.parse(segments[i]?.body ?? "", { async: false }) as string);
          if (RIGOR_ORDER[rigor] < RIGOR_ORDER[(seg.rigor ?? "key") as RigorMode]) {
            return <div key={i} hidden data-rigor={seg.rigor} className="rigor-box" />;
          }
          return (
            <div key={i} className={`rigor-box rigor-${seg.rigor}`} data-rigor={seg.rigor}>
              <div className="rigor-title">
                {seg.rigor === "key" ? "Key concept" : seg.rigor === "deep" ? "Deep dive" : "Applied track"}
                {seg.title ? ` · ${seg.title}` : ""}
              </div>
              <div dangerouslySetInnerHTML={{ __html: bodyHtml }} />
            </div>
          );
        }
        return <div key={i} dangerouslySetInnerHTML={{ __html: seg.html }} />;
      })}
    </div>
  );
}
export function findMatches(text: string, query: string): boolean {
  if (!query.trim()) return false;
  return text.toLowerCase().includes(query.toLowerCase());
}

export default function Reader({ docIdOverride }: { docIdOverride?: string }) {
  const params = useParams();
  const docId = docIdOverride ?? params.docId;
  const [kindFilter, setKindFilter] = useState<DocKind | "all">("all");
  const [query, setQuery] = useState("");
  const [rigor, setRigor] = useState<RigorMode>("analytical");
  const [current, setCurrent] = useState<DocMeta | null>(
    DOCUMENT_MANIFEST.find((d) => d.id === docId) ?? DOCUMENT_MANIFEST[0] ?? null,
  );
  const [md, setMd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (docIdOverride === undefined) {
      const found = DOCUMENT_MANIFEST.find((d) => d.id === docId) ?? DOCUMENT_MANIFEST[0] ?? null;
      setCurrent(found);
    }
  }, [docId, docIdOverride]);

  useEffect(() => {
    if (!current) return;
    let cancelled = false;
    setMd(null); setError(null);
    void ensureHighlightTheme();
    fetchDocument(current)
      .then((text) => { if (!cancelled) setMd(text); })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [current]);

  const visible = DOCUMENT_MANIFEST.filter((d) => kindFilter === "all" || d.kind === kindFilter);
  const kinds: Array<DocKind | "all"> = ["all", "book", "workbook", "guide", "essay"];
  const currentIndex = current ? DOCUMENT_MANIFEST.indexOf(current) : -1;
  const prev = currentIndex > 0 ? DOCUMENT_MANIFEST[currentIndex - 1] : null;
  const next = currentIndex >= 0 && currentIndex < DOCUMENT_MANIFEST.length - 1 ? DOCUMENT_MANIFEST[currentIndex + 1] : null;

  const inDocMatches = useMemo(() => {
    if (!md || !query.trim()) return 0;
    return md.toLowerCase().split(query.toLowerCase()).length - 1;
  }, [md, query]);

  // per-document table of contents (h2 headings)
  const toc = useMemo(() => (md ? tocFromMarkdown(md) : []), [md]);

  // personal completion state (labs map doubles as "marked complete")
  const completeKey = current ? `/books/${current.id}` : null;
  const [completed, setCompleted] = useState(false);
  useEffect(() => {
    setCompleted(completeKey ? loadTracker(window.localStorage).labs[completeKey]?.done === true : false);
  }, [completeKey]);

  function toggleComplete() {
    if (!completeKey) return;
    const state = loadTracker(window.localStorage);
    const isDone = state.labs[completeKey]?.done === true;
    markLab(window.localStorage, completeKey, !isDone);
    setCompleted(!isDone);
    window.dispatchEvent(new Event("tracker-changed"));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <Card className="p-4">
          <label htmlFor="doc-filter" className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">Filter by document type</label>
          <select
            id="doc-filter"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as DocKind | "all")}
            className="mb-3 w-full rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-2 py-1.5 text-sm"
          >
            {kinds.map((k) => <option key={k} value={k}>{k === "all" ? "All documents" : KIND_LABEL[k]}</option>)}
          </select>
          <label htmlFor="doc-search" className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">Search in document</label>
          <input
            id="doc-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. stampede, port, ADR…"
            className="w-full rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-2 py-1.5 text-sm"
          />
          {query.trim() && (
            <p className="mt-1 text-[11px] text-[color:var(--color-inksub)]" aria-live="polite">
              {inDocMatches} occurrence{inDocMatches === 1 ? "" : "s"} in this document
            </p>
          )}
          <nav aria-label="Document list" className="mt-4 max-h-80 space-y-0.5 overflow-y-auto pr-1 lg:max-h-[26rem]">
            {visible.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setCurrent(d)}
                aria-current={current?.id === d.id ? "page" : undefined}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] leading-snug transition-colors ${
                  current?.id === d.id
                    ? "bg-[color:var(--color-teal-soft)] font-semibold text-[color:var(--color-teal-deep)]"
                    : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]"
                }`}
              >
                {d.title}
              </button>
            ))}
          </nav>
        </Card>
        {toc.length >= 3 && (
          <Card className="mt-4 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">On this page</h3>
            <nav aria-label="Table of contents" className="mt-2 space-y-0.5">
              {toc.map((h) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  className="block rounded-lg px-2.5 py-1 text-[12px] leading-snug text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)] hover:text-[color:var(--color-teal-deep)]"
                >
                  {h.text}
                </a>
              ))}
            </nav>
          </Card>
        )}
        <Card className="mt-4 p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-inksub)]">Rigor mode</h3>
          <div className="mt-2 flex flex-col gap-1" role="group" aria-label="Rigor mode">
            {(["applied", "analytical", "deep"] as RigorMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setRigor(mode)}
                aria-pressed={rigor === mode}
                className={`rounded-lg px-2.5 py-1.5 text-left text-[13px] ${
                  rigor === mode ? "bg-[color:var(--color-teal)] text-white" : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]"
                }`}
              >
                {mode === "applied" ? "Applied / Simulation" : mode === "analytical" ? "Analytical / Standard" : "Deep-Dive / Formal"}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-[color:var(--color-inksub)]">
            One authored text, filtered at render: Applied hides deep-dive boxes; Deep-Dive hides applied-track boxes.
          </p>
        </Card>
      </aside>

      <article className="min-w-0">
        {current && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <Badge tone={current.kind === "workbook" ? "orange" : "teal"}>{KIND_LABEL[current.kind]}</Badge>
            {current.module && <Badge tone="muted">Module {current.module}</Badge>}
            <h1 className="font-[family-name:var(--font-heading)] text-xl font-bold text-[color:var(--color-teal-deep)] sm:text-2xl">{current.title}</h1>
            <button
              type="button"
              onClick={toggleComplete}
              aria-pressed={completed}
              className={`ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                completed
                  ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal)] text-white"
                  : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] text-[color:var(--color-inksub)] hover:border-[color:var(--color-teal)]"
              }`}
            >
              <CheckCircle2 size={13} aria-hidden="true" />
              {completed ? "Completed" : "Mark as completed"}
            </button>
          </div>
        )}
        {error && <Card className="border-l-4 border-l-[color:var(--color-orange)]">{error}</Card>}
        {!error && !md && <p className="text-sm text-[color:var(--color-inksub)]" role="status">Loading document…</p>}
        {md && current && <RenderMarkdown md={md} rigor={rigor} />}
        <div className="mt-8 flex flex-wrap justify-between gap-3 border-t border-[color:var(--color-line)] pt-4">
          {prev ? (
            <Button asChild variant="outline" size="sm"><Link to={`/books/${prev.id}`}>← {prev.title}</Link></Button>
          ) : <span />}
          {next && (
            <Button asChild variant="outline" size="sm">
              <Link to={`/books/${next.id}`} onClick={() => window.scrollTo(0, 0)}>{next.title} →</Link>
            </Button>
          )}
        </div>
        {current && current.kind !== "tutorial" && (
          <p className="mt-4 text-xs text-[color:var(--color-inksub)]">
            Prefer print? Download the PDF from the{" "}
            <Link className="underline" to="/training">Training page</Link> — this text is also in{" "}
            <code className="font-[family-name:var(--font-num)]">{withBase("content/" + current.path)}</code> inside the repository.
          </p>
        )}
      </article>
    </div>
  );
}
