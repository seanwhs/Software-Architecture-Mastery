import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card, SectionTitle } from "../components/ui/card";
import { RenderMarkdown, findMatches } from "./Reader";
import { fetchDocument, TUTORIAL_PARTS, type DocMeta } from "../lib/content";
import { withBase } from "../lib/utils";

/** Extracts the status banner line from a tutorial part (first blockquote). */
function statusBanner(md: string): string | null {
  const m = /^>\s*\*\*Status:\*\*(.*)$/m.exec(md);
  return m ? m[0] : null;
}

export default function Tutorials() {
  const params = useParams();
  const [current, setCurrent] = useState<DocMeta>(
    TUTORIAL_PARTS.find((p) => p.id === params.partId) ?? TUTORIAL_PARTS[0]!,
  );
  const [md, setMd] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const found = TUTORIAL_PARTS.find((p) => p.id === params.partId) ?? TUTORIAL_PARTS[0]!;
    setCurrent(found);
  }, [params.partId]);

  useEffect(() => {
    let cancelled = false;
    setMd(null); setError(null);
    fetchDocument(current)
      .then((text) => !cancelled && setMd(text))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => { cancelled = true; };
  }, [current]);

  const banner = md ? statusBanner(md) : null;
  const matched = TUTORIAL_PARTS.filter((p) => !query.trim() || findMatches(p.title, query));

  return (
    <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <Card className="p-4">
          <label htmlFor="tut-search" className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">Filter parts</label>
          <input
            id="tut-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="part name…"
            className="mb-3 w-full rounded-lg border border-[color:var(--color-line)] bg-[color:var(--color-surface)] px-2 py-1.5 text-sm"
          />
          <nav aria-label="Tutorial parts" className="space-y-0.5">
            {matched.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setCurrent(p)}
                aria-current={current.id === p.id ? "page" : undefined}
                className={`block w-full rounded-lg px-2.5 py-1.5 text-left text-[13px] ${
                  current.id === p.id
                    ? "bg-[color:var(--color-teal-soft)] font-semibold text-[color:var(--color-teal-deep)]"
                    : "text-[color:var(--color-inksub)] hover:bg-[color:var(--color-surface2)]"
                }`}
              >
                {p.title}
              </button>
            ))}
          </nav>
          <p className="mt-3 text-[11px] leading-snug text-[color:var(--color-inksub)]">
            The finished app for every step lives in <code className="font-[family-name:var(--font-num)]">app/</code> —{" "}
            <a className="underline" href={withBase("app/")} target="_blank" rel="noreferrer">open it standalone</a> or on the{" "}
            <a className="underline" href="#/lab">Live App route</a>.
          </p>
        </Card>
      </aside>

      <article className="min-w-0">
        <SectionTitle kicker="Tutorial series" title="TaskFlow, built part by part" sub="Each step follows The Target → The Concept → The Implementation → The Verification. Nothing is left as an exercise for the reader." />
        {banner && (
          <div className="mb-4 rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-teal-soft)] px-4 py-3 text-xs font-medium text-[color:var(--color-teal-deep)]" role="status">
            {banner.replace(/^>\s*/, "")}
          </div>
        )}
        {error && <Card className="border-l-4 border-l-[color:var(--color-orange)]">{error}</Card>}
        {!error && !md && <p className="text-sm text-[color:var(--color-inksub)]" role="status">Loading part…</p>}
        {md && <RenderMarkdown md={md} rigor="analytical" />}
      </article>
    </div>
  );
}
