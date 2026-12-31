import { useMemo, useState } from "react";
import { Copy, Download, FileText, Plus, Save } from "lucide-react";
import { Card, SectionTitle, Badge } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";

const ADR_KEY = "archmastery.adrs.v1";

interface SavedAdr { id: string; number: number; title: string; status: string; markdown: string; at: string }

function loadAdrs(): SavedAdr[] {
  try {
    const raw = window.localStorage.getItem(ADR_KEY);
    return raw ? (JSON.parse(raw) as SavedAdr[]).sort((a, b) => a.number - b.number) : [];
  } catch { return []; }
}

function persist(list: SavedAdr[]): void {
  try { window.localStorage.setItem(ADR_KEY, JSON.stringify(list)); } catch { /* quota */ }
}

const emptyForm = {
  title: "",
  status: "Proposed",
  context: "",
  options: "",
  decision: "",
  consequences: "",
  supersedes: "",
};

function buildMarkdown(form: typeof emptyForm, number: number): string {
  const date = new Date().toISOString().slice(0, 10);
  const options = form.options.split(/\n\s*\n/).filter((s) => s.trim());
  return [
    `# ADR-${String(number).padStart(4, "0")}: ${form.title || "(untitled decision)"}`,
    ``,
    `## Status`,
    ``,
    `${form.status}${form.supersedes ? ` — supersedes ${form.supersedes}` : ""}`,
    `## Date`,
    ``,
    date,
    `## Context`,
    ``,
    form.context || "_(What forces are in play? Which quality attributes, constraints and pressures shaped this decision?)_",
    `## Options considered`,
    ``,
    ...(options.length ? options.flatMap((o) => [`### ${o.split("\n")[0] ?? "Option"}`, ``, o.split("\n").slice(1).join("\n").trim() || "_(trade-offs, cost to exit, fit with forces)_", ``]) : ["_(One option per block: first line = name, following lines = trade-offs)_", ``]),
    `## Decision`,
    ``,
    form.decision || "_(The choice, stated in one active sentence.)_",
    `## Consequences`,
    ``,
    form.consequences || "_(What becomes easier, what becomes harder, what we must now monitor — the honest bill.)_",
    ``,
    `---`,
    `Generated with the Architecture Mastery ADR workshop. Records are immutable: supersede, never edit.`,
  ].join("\n");
}

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

function Field({ id, label, value, onChange, rows = 3, hint, mono }: {
  id: string; label: string; value: string; onChange: (v: string) => void; rows?: number; hint?: string; mono?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">{label}</label>
      <textarea id={id} aria-label={label} rows={rows} value={value} onChange={(e) => onChange(e.target.value)}
        className={cn("w-full rounded-xl border border-[color:var(--color-line)] bg-white p-3 text-sm leading-6", mono && "font-[family-name:var(--font-num)]")} />
      {hint && <p className="mt-1 text-[11px] text-[color:var(--color-inksub)]">{hint}</p>}
    </div>
  );
}

export default function Adr() {
  const [list, setList] = useState<SavedAdr[]>(() => loadAdrs());
  const [form, setForm] = useState(emptyForm);
  const [savedFlash, setSavedFlash] = useState(false);
  const nextNumber = list.reduce((m, a) => Math.max(m, a.number), 0) + 1;
  const markdown = useMemo(() => buildMarkdown(form, nextNumber), [form, nextNumber]);

  const set = (k: keyof typeof emptyForm) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const save = () => {
    if (!form.title.trim() || !form.decision.trim()) return;
    const entry: SavedAdr = { id: `adr-${nextNumber}`, number: nextNumber, title: form.title, status: form.status, markdown, at: new Date().toISOString() };
    const next = [...list, entry];
    setList(next);
    persist(next);
    setForm({ ...emptyForm, supersedes: form.supersedes });
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2500);
  };

  return (
    <div className="space-y-8">
      <SectionTitle
        kicker="Decision workshop"
        title="ADR builder"
        sub="Architecture Decision Records in the standard Nygard format: context, options, decision, consequences. Numbered and immutable by design — supersede, never edit. Saved locally, exportable as Markdown for your repo's docs/adr folder."
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_170px]">
            <div>
              <label htmlFor="adr-title" className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">Decision title (one line, imperative)</label>
              <input id="adr-title" aria-label="Decision title" value={form.title} onChange={(e) => set("title")(e.target.value)}
                placeholder="Use managed Postgres with read replicas instead of self-hosted MySQL"
                className="w-full rounded-xl border border-[color:var(--color-line)] bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label htmlFor="adr-status" className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">Status</label>
              <select id="adr-status" aria-label="ADR status" value={form.status} onChange={(e) => set("status")(e.target.value)}
                className="w-full rounded-xl border border-[color:var(--color-line)] bg-white px-3 py-2 text-sm">
                {["Proposed", "Accepted", "Superseded", "Deprecated"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <Field id="adr-context" label="Context" value={form.context} onChange={set("context")} rows={4}
            hint="The forces: quality attributes, constraints, pressures, teams involved. Written so a newcomer in a year understands why this was even a question." />
          <Field id="adr-options" label="Options considered" value={form.options} onChange={set("options")} rows={6} mono
            hint="One option per block. First line = option name; following lines = trade-offs, exit cost, fit with the forces. Include the boring default and the rejected favorite." />
          <Field id="adr-decision" label="Decision" value={form.decision} onChange={set("decision")} rows={3}
            hint="One active sentence. 'We will…' — not 'We considered…'." />
          <Field id="adr-consequences" label="Consequences" value={form.consequences} onChange={set("consequences")} rows={4}
            hint="What becomes easier, what becomes harder, what must now be monitored. The honest bill, both sides." />
          <div>
            <label htmlFor="adr-supersedes" className="mb-1 block text-xs font-semibold text-[color:var(--color-inksub)]">Supersedes (optional)</label>
            <select id="adr-supersedes" aria-label="Supersedes ADR" value={form.supersedes} onChange={(e) => set("supersedes")(e.target.value)}
              className="w-full rounded-xl border border-[color:var(--color-line)] bg-white px-3 py-2 text-sm">
              <option value="">— none —</option>
              {list.map((a) => <option key={a.id} value={`ADR-${String(a.number).padStart(4, "0")}`}>ADR-{String(a.number).padStart(4, "0")}: {a.title}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={save} disabled={!form.title.trim() || !form.decision.trim()}>
              <Save size={14} aria-hidden="true" /> Save as ADR-{String(nextNumber).padStart(4, "0")}
            </Button>
            <Button size="sm" variant="outline" onClick={() => navigator.clipboard?.writeText(markdown).then(() => setSavedFlash(true)).catch(() => { /* clipboard denied */ })}>
              <Copy size={14} aria-hidden="true" /> Copy Markdown
            </Button>
            <Button size="sm" variant="outline" onClick={() => downloadMarkdown(`ADR-${String(nextNumber).padStart(4, "0")}.md`, markdown)}>
              <Download size={14} aria-hidden="true" /> Download .md
            </Button>
            {savedFlash && <Badge tone="teal">Saved locally ✓</Badge>}
          </div>
        </Card>
        <Card className="overflow-hidden">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-semibold"><FileText size={15} className="text-[color:var(--color-teal)]" aria-hidden="true" /> Live preview</h3>
            <Badge tone="muted">Nygard format</Badge>
          </div>
          <pre className="max-h-[640px] overflow-auto whitespace-pre-wrap rounded-xl bg-[#242b32] p-4 font-[family-name:var(--font-num)] text-[12.5px] leading-6 text-[#e7f1ed]">{markdown}</pre>
        </Card>
      </div>
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Your ADR log <span className="ml-1 text-xs font-normal text-[color:var(--color-inksub)]">({list.length} records, stored in this browser)</span></h3>
          <Button size="sm" variant="outline" onClick={() => setForm(emptyForm)}><Plus size={14} aria-hidden="true" /> New blank ADR</Button>
        </div>
        {list.length === 0 ? (
          <p className="mt-3 text-sm text-[color:var(--color-inksub)]">No records yet. A good first entry: an ADR for a real decision your team made this quarter — including the option you rejected and why.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {list.map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-3 rounded-xl border border-[color:var(--color-line)] bg-white px-3 py-2">
                <div className="min-w-0">
                  <span className="text-sm font-semibold">ADR-{String(a.number).padStart(4, "0")}: {a.title}</span>
                  <span className="ml-2 text-xs text-[color:var(--color-inksub)]">{a.at.slice(0, 10)} · {a.status}</span>
                </div>
                <Button size="sm" variant="outline" onClick={() => downloadMarkdown(`ADR-${String(a.number).padStart(4, "0")}.md`, a.markdown)}>export</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
