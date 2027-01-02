import { Link } from "react-router-dom";
import { Badge, Card, SectionTitle } from "../components/ui/card";

const SOURCES = [
  { name: "programming-principles", role: "Principle catalogue grounding Module 1 (SOLID, KISS, YAGNI, DRY, connascence, CQS, Law of Demeter).", url: "https://github.com/webpro/programming-principles" },
  { name: "system-design-react-code-examples", role: "Frontend system-design concerns grounding Module 2 (SPA vs SSR, state tiers, rendering behaviour).", url: "https://github.com/paoloripamonti/system-design-react-code-examples" },
  { name: "Uber RIBs", role: "Router/Interactor/Builder separation adapted in Module 2 — logic trees vs view trees.", url: "https://github.com/uber/RIBs" },
  { name: "eslint-plugin-boundaries", role: "Element types + dependency policies powering both shipped lint configurations.", url: "https://github.com/javierbrea/eslint-plugin-boundaries" },
  { name: "backend-cheats", role: "Cheat-sheet visual grounding for Module 4 topics.", url: "https://github.com/cheatsnake/backend-cheats" },
  { name: "domain-driven-hexagon", role: "Reference structure for Module 3 and TaskFlow (module layout, ports, DDD base classes, CQRS-lite).", url: "https://github.com/Sairyss/domain-driven-hexagon" },
];

export default function About() {
  return (
    <div className="space-y-8">
      <SectionTitle kicker="About" title="Architecture Mastery" sub="A FOSS educational ecosystem: course book, workbook, tutorial series, slide deck, trainer and student guides, a built reference application, a 3D simulator and this portal — one repository, two licenses." />

      <Card>
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">About the author</h2>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[color:var(--color-ink)]">
          Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based
          in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing
          secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries,
          he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.
        </p>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[color:var(--color-inksub)]">
          His companion manifesto <strong>"Why Architecture in the Age of AI"</strong> ("Architecture First") — the six principles,
          the accountability loop and the sourced case studies — was merged into this portal as the{" "}
          <Link to="/ai-age" className="text-[color:var(--color-teal-deep)] underline">Age of AI wing</Link> in v3.0, with its vocabulary
          folded into the <Link to="/glossary" className="text-[color:var(--color-teal-deep)] underline">glossary</Link> and its arguments
          expanded in book chapter 9 and Field Notes 07–10. Version 4.0 added the{" "}
          <Link to="/ops" className="text-[color:var(--color-teal-deep)] underline">Field Ops wing</Link> — the run-half of the
          discipline (incident command, SLOs and error budgets, capacity, cost architecture, migration execution,
          postmortems) — anchored by twelve sourced real-world incidents and book chapter 14.
        </p>
      </Card>

      <Card>
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">Source materials</h2>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-[color:var(--color-inksub)]">
          The curriculum was grounded in public reference repositories provided with the brief. They are used conceptually —
          patterns and terminology — and none of their content is redistributed. A further reading list (commercial titles,
          cited by name only) appears in Appendix B of the main book.
        </p>
        <ul className="mt-4 space-y-3">
          {SOURCES.map((s) => (
            <li key={s.name} className="rounded-xl border border-[color:var(--color-line)] bg-[color:var(--color-surface2)]/60 p-3">
              <a href={s.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-[color:var(--color-teal-deep)] underline">{s.name}</a>
              <p className="mt-1 text-xs text-[color:var(--color-inksub)]">{s.role}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card>
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-teal-deep)]">Licenses &amp; tooling</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge tone="teal">Code: MIT</Badge>
          <Badge tone="teal">Text &amp; illustrations: CC BY-SA 4.0</Badge>
          <Badge tone="muted">React · Vite · TypeScript · Tailwind · React Three Fiber</Badge>
          <Badge tone="muted">highlight.js · marked · Radix UI · lucide</Badge>
          <Badge tone="muted">python-docx · python-pptx · LibreOffice (document pipeline)</Badge>
        </div>
        <p className="mt-3 max-w-3xl text-xs leading-relaxed text-[color:var(--color-inksub)]">
          Full attribution with license identifiers lives in <code className="font-[family-name:var(--font-num)]">THIRD_PARTY_NOTICES.md</code>{" "}
          at the repository root. Diagrams and module cartoons were produced specifically for this course; the cartoons are
          labelled illustrative and make no claims about real systems or agencies. This portal is a static single-page
          application: no accounts, no network calls beyond loading its own files, all state in your browser.
        </p>
      </Card>

      <Card className="border-l-4 border-l-[color:var(--color-orange)]">
        <h2 className="font-[family-name:var(--font-heading)] text-lg font-bold text-[color:var(--color-orange-deep)]">Draft Edition</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[color:var(--color-ink)]">
          Everything here is complete and reviewed; the draft label signals that each cohort's feedback feeds the next
          revision. Found something wrong? File an issue against the repository — the checks battery will keep you honest
          as fast as the authors.
        </p>
        <Link to="/books/ch01" className="mt-3 inline-block text-sm font-semibold text-[color:var(--color-teal-deep)] underline">Start with Chapter 1 →</Link>
      </Card>
    </div>
  );
}
