import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, ArrowLeft, ArrowRight, Clock, CheckCircle2, Eye, XCircle } from "lucide-react";
import { Badge, Card, SectionTitle } from "../components/ui/card";
import { CASE_STUDIES, type CaseStudy } from "../lib/cases";
import { topicById } from "../lib/architectureTopics";
import { cn } from "../lib/utils";

const SEV_CLASS = {
  "SEV-1": "bg-red-100 text-red-800 border-red-300",
  "SEV-2": "bg-[color:var(--color-orange-soft)] text-[color:var(--color-orange-deep)] border-[#f0c7ae]",
  "SEV-3": "bg-[color:var(--color-surface2)] text-[color:var(--color-inksub)] border-[color:var(--color-line)]",
};

function CaseList({ active, onSelect }: { active: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="space-y-3">
      {CASE_STUDIES.map((c, i) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onSelect(c.id)}
          className={cn(
            "block w-full rounded-2xl border p-4 text-left transition-colors",
            active === c.id
              ? "border-[color:var(--color-teal)] bg-[color:var(--color-teal-soft)]"
              : "border-[color:var(--color-line)] bg-[color:var(--color-surface)] hover:border-[color:var(--color-teal)]",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-[family-name:var(--font-num)] text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-inksub)]">Case {String(i + 1).padStart(2, "0")}</span>
            <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold", SEV_CLASS[c.severity])}>{c.severity}</span>
          </div>
          <h3 className="mt-1.5 font-semibold leading-snug">{c.title}</h3>
          <p className="mt-1 text-xs text-[color:var(--color-inksub)]">{c.company} · {c.sector}</p>
        </button>
      ))}
    </div>
  );
}

function TopicLinks({ topics }: { topics: string[] }) {
  const valid = topics.map((t) => topicById(t)).filter(Boolean);
  if (valid.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {valid.map((t) => (
        <Link key={t!.id} to={`/architecture?topic=${t!.id}`} className="inline-flex items-center rounded-full border border-[color:var(--color-line)] bg-[color:var(--color-teal-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[color:var(--color-teal-deep)] hover:border-[color:var(--color-teal)]">
          {t!.title}
        </Link>
      ))}
    </div>
  );
}

function CaseDetail({ c }: { c: CaseStudy }) {
  const [showAnalysis, setShowAnalysis] = useState(false);
  return (
    <article className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn("rounded-full border px-2.5 py-0.5 text-[11px] font-bold", SEV_CLASS[c.severity])}>{c.severity}</span>
          <span className="inline-flex items-center gap-1 text-xs text-[color:var(--color-inksub)]"><Clock size={12} aria-hidden="true" /> {c.duration}</span>
          {c.modules.map((m) => <Badge key={m} tone="teal">{m}</Badge>)}
        </div>
        <h1 className="mt-2 font-[family-name:var(--font-heading)] text-2xl font-bold text-[color:var(--color-teal-deep)] sm:text-3xl">{c.title}</h1>
        <p className="mt-1 text-sm font-semibold text-[color:var(--color-inksub)]">{c.company} — {c.sector}</p>
        <p className="mt-3 text-sm leading-7">{c.summary}</p>
      </div>

      <Card>
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><AlertTriangle size={16} className="text-[color:var(--color-orange)]" aria-hidden="true" /> The story</h2>
        <div className="space-y-3 text-sm leading-7">
          {c.narrative.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">Incident timeline</h2>
        <ol className="relative space-y-4 border-l-2 border-[color:var(--color-line)] pl-5">
          {c.timeline.map((t, i) => (
            <li key={i} className="relative">
              <span aria-hidden="true" className="absolute -left-[27px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-[color:var(--color-teal)]" />
              <div className="font-[family-name:var(--font-num)] text-xs font-bold text-[color:var(--color-teal-deep)]">{t.t}</div>
              <div className="text-sm leading-6">{t.event}</div>
            </li>
          ))}
        </ol>
      </Card>

      {!showAnalysis ? (
        <Card className="border-l-4 border-l-[color:var(--color-orange)] text-center">
          <p className="text-sm font-semibold">Form your own diagnosis before revealing the analysis.</p>
          <p className="mt-1 text-xs text-[color:var(--color-inksub)]">What failed? Which principle? What single change prevents the class of failure?</p>
          <button
            type="button"
            onClick={() => setShowAnalysis(true)}
            className="mx-auto mt-4 inline-flex items-center gap-2 rounded-lg bg-[color:var(--color-orange)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[color:var(--color-orange-deep)]"
          >
            <Eye size={15} aria-hidden="true" /> Reveal the architecture analysis
          </button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="border-l-4 border-l-red-400">
            <h2 className="mb-3 flex items-center gap-2 font-semibold"><XCircle size={16} className="text-red-500" aria-hidden="true" /> What went wrong</h2>
            <ul className="space-y-2">
              {c.wentWrong.map((w, i) => <li key={i} className="flex gap-2 text-sm leading-6"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" />{w}</li>)}
            </ul>
          </Card>
          <Card className="border-l-4 border-l-[color:var(--color-teal)]">
            <h2 className="mb-3 flex items-center gap-2 font-semibold"><CheckCircle2 size={16} className="text-[color:var(--color-teal)]" aria-hidden="true" /> What saved them</h2>
            <ul className="space-y-2">
              {c.savedThem.map((w, i) => <li key={i} className="flex gap-2 text-sm leading-6"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-teal)]" />{w}</li>)}
            </ul>
          </Card>
        </div>
      )}

      <Card>
        <h2 className="mb-3 font-semibold">Discussion questions</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-6">
          {c.questions.map((q, i) => <li key={i}>{q}</li>)}
        </ol>
      </Card>

      <Card className="bg-[color:var(--color-teal-soft)]">
        <div className="text-xs font-bold uppercase tracking-widest text-[color:var(--color-teal-deep)]">The lesson</div>
        <p className="mt-2 font-[family-name:var(--font-heading)] text-lg font-bold leading-snug text-[color:var(--color-teal-deep)]">{c.lesson}</p>
        {c.topics.length > 0 && (
          <div className="mt-4">
            <div className="mb-1.5 text-xs font-semibold text-[color:var(--color-inksub)]">Study the patterns involved:</div>
            <TopicLinks topics={c.topics} />
          </div>
        )}
      </Card>
    </article>
  );
}

export default function Cases() {
  const [params, setParams] = useSearchParams();
  const [activeId, setActiveId] = useState<string | null>(null);

  // deep link ?case=<id> opens that case directly
  useEffect(() => {
    const id = params.get("case");
    if (id && CASE_STUDIES.some((c) => c.id === id)) setActiveId(id);
  }, [params]);

  const active = CASE_STUDIES.find((c) => c.id === activeId) ?? null;
  const index = active ? CASE_STUDIES.indexOf(active) : -1;

  function select(id: string | null) {
    setActiveId(id);
    setParams(id ? { case: id } : {}, { replace: true });
  }

  return (
    <div className="space-y-8">
      {!active && (
        <SectionTitle
          kicker="Case studies"
          title="Outages you can learn from without causing one"
          sub="Eight fictional companies, eight realistic failure mechanics drawn from the industry's greatest hits. Read the story, form your own diagnosis, then compare it with the architectural analysis — every case links to the field-guide topics involved."
        />
      )}
      <div className={active ? "grid gap-6 lg:grid-cols-[280px_1fr]" : ""}>
        {active && (
          <div className="space-y-4">
            <button type="button" onClick={() => select(null)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-teal-deep)] underline underline-offset-2">
              <ArrowLeft size={15} aria-hidden="true" /> All cases
            </button>
            <CaseList active={activeId} onSelect={select} />
          </div>
        )}
        {active ? (
          <div className="space-y-5">
            <CaseDetail c={active} />
            <div className="flex items-center justify-between border-t border-[color:var(--color-line)] pt-4">
              {index > 0 && CASE_STUDIES[index - 1] ? (
                <button type="button" onClick={() => select(CASE_STUDIES[index - 1]!.id)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-inksub)]">
                  <ArrowLeft size={15} aria-hidden="true" /> {CASE_STUDIES[index - 1]!.title}
                </button>
              ) : <span />}
              {index >= 0 && index < CASE_STUDIES.length - 1 && CASE_STUDIES[index + 1] ? (
                <button type="button" onClick={() => select(CASE_STUDIES[index + 1]!.id)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-teal-deep)]">
                  {CASE_STUDIES[index + 1]!.title} <ArrowRight size={15} aria-hidden="true" />
                </button>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CASE_STUDIES.map((c, i) => (
              <button key={c.id} type="button" onClick={() => select(c.id)} className="group text-left">
                <Card className="h-full border-l-4 border-l-[color:var(--color-teal)] transition-shadow group-hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="font-[family-name:var(--font-num)] text-[10px] font-bold uppercase tracking-widest text-[color:var(--color-inksub)]">Case {String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("rounded-full border px-2 py-0.5 text-[10px] font-bold", SEV_CLASS[c.severity])}>{c.severity}</span>
                  </div>
                  <h3 className="mt-2 font-semibold">{c.title}</h3>
                  <p className="mt-1 text-xs text-[color:var(--color-inksub)]">{c.company} · {c.sector}</p>
                  <p className="mt-3 text-xs leading-5 text-[color:var(--color-inksub)]">{c.summary.slice(0, 120)}…</p>
                </Card>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
