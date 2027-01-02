# Architecture Mastery

**Architecting Resilient Software — From Principles to Production.** A complete, FOSS educational ecosystem: a course book, a hands-on workbook with full answer keys, a multi-part build-along tutorial series, a slide deck with speaker notes, trainer and student guides, a built hexagonal reference application, a 3D systems simulator, and an interactive learning portal — one repository, publishable to GitHub Pages with a single workflow.

> **Draft Edition** — every artefact is complete and reviewed; the draft label marks a living text refined with each cohort. Code is MIT; text, books, guides, diagrams and cartoons are CC BY-SA 4.0. Everything runs offline and nothing ships proprietary.

---

## What you get

| Directory | Contents |
| --- | --- |
| `books/` | **Main Book** (14 chapters + glossary, source map, data dictionary appendices — Chapters 11–14 are the Architecture Field Guide extension, with Chapter 14 covering operations) and **Companion Workbook** (Modules 1–9, 21 labs, worksheets, complete worked answer keys) — each as `.docx` + `.pdf`, plus clearly labelled update-supplement `.docx`/`.pdf` files from the curriculum alignment bundle |
| `tutorials/` | Parts 00–06 (TaskFlow spine): scaffold → domain ring → application ring → adapters & mock server → UI & portal embed → governance & deployment, plus the Field-Guide **extension Parts 07–10** (design principles & Strategy, event contracts & idempotency, CQRS & service boundaries, Twelve-Factor & resilience) with examples in Python, JavaScript, C++ and Java. Every step follows **Target → Concept → Implementation → Verification** |
| `training/` | **Slide deck** (42 slides, speaker notes on every slide) `.pptx` + `.pdf`, plus **Trainer Guide** (Parts 1–8 incl. the extension facilitation block) and **Student Guide** (Parts 1–7 incl. the extension sequence) (`.docx` + `.pdf`), and the clearly labelled guide/tutorial track update documents |
| `app/` | **TaskFlow** — the reference application: a hexagonal TypeScript task manager with a pure domain ring, six use cases over four ports, three swappable persistence adapters, an in-page mock server, 48 tests, and a boundaries lint config that enforces the architecture |
| `website/` | The **portal**: the **Age of AI wing** (`/ai-age` — the merged "Why Architecture in the Age of AI" manifesto: 12 principles, the five-stage accountability loop, the L0–L5 agent-autonomy ladder, the deterministic-substrate map, a prompt-injection defence lab, agent workflow patterns, the OWASP LLM Top 10 mapped to architectural controls, 15 sourced failures + 12 sourced wins, 12 sector use cases, and a readiness checklist that exports an ADR stub), the **Field Ops wing** (`/ops` — v4.0: architecture in production — 12 sourced real-world incidents with published sources, the incident-command playbook, an SLO & error-budget lab with multiwindow burn-rate alerting, an Erlang-C capacity & queueing lab, a deployment-strategy blast-radius simulator, cost architecture with a unit-economics calculator, the strangler migration execution map with signable cutover gates, an on-call & toil lab, a blameless postmortem builder that exports markdown, and a 26-point production-readiness checklist), the online reader (books + workbook + guides + tutorials + field notes, per-document table of contents, completion tracking, search, rigor toggles, syntax highlighting), the embedded live app with reset/sandbox controls, the StackTown 3D simulator, the **systems lab** (6 live simulators: hash rings, circuit breakers, LRU cache, CAP, backpressure, token buckets), the **pattern atlas** (80 mapped patterns incl. AI-era and production/ops families, with neighborhoods) and **antipatterns catalog** (44 failure modes incl. vibe architecting and the cause-alert flood), the **quality-attribute explorer** (16 -ilities + tension web), **architecture katas** (14 timed scenarios incl. the incident-command tabletop and the strangler-migration kata, with rubric self-scoring) and the **system-design interview trainer** (9 drills incl. SLO design and the region exit), the **ADR workshop** (Nygard-format builder + local log + export), the **quiz arena** (220 questions, timed rounds, streak scoring), the **architecture toolbox** (availability, queueing, cache AMAT, sharding, rate-limit, error-budget and unit-economics calculators), **decision guides** (twelve interactive trade-off trees incl. deploy strategy, SLO targets, migration approach and on-call design), **eighteen outage case studies**, **253-term glossary with leitner flashcards**, **29 printable cheat sheets incl. incident comms and the strangler checklist**, a dynamic content library (IndexedDB), global search (⌘K) across every document and both wings' corpora, and the mastery tracker (localStorage) with XP ranks, JSON/CSV problem-bank export and printable worksheets |
| `checks/` | Nine runnable verification scripts with explicit pass conditions (license audit, artifact audit, **content-expansion density audit**, bundle budget, offline fallback, tracker round-trip, ARIA heuristics, embedded-app smoke, simulation fixtures) |
| `content/` | The single source of truth for all course text (consumed by the document pipeline and the portal's reader), including the fourteen-essay **Field Notes** series (`content/essays/`) |
| `assets/` | Architecture diagrams and module cartoons produced for the course |

---

## Quick start

```bash
# 1) Reference application (TypeScript 5, Node 22 LTS)
cd app
npm ci
npm test          # 48 tests — domain, use cases, contract suite, UI contract
npm run check     # typecheck + boundaries lint + tests + build

# 2) Portal (React 19 + Vite)
cd ../website
npm ci
npm run sync      # copy course content, art, PDFs into public/
npm run dev       # http://localhost:5173

# 3) Governance battery
cd ..
node checks/run-all-checks.mjs --built
```

## Publish to GitHub Pages

The repository is structured to be pushed as-is — as a monorepo, or with `website/` copied into its own repository (the workflow and base configuration are identical).

1. **Push it**

   ```bash
   git init
   git add .
   git commit -m "Architecture Mastery — Draft Edition"
   git branch -M main
   git remote add origin https://github.com/<your-account>/architecture-mastery.git
   git push -u origin main
   ```

2. **Turn on Pages**: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.

3. **Watch the workflow** (`.github/workflows/deploy-pages.yml`): it runs `npm ci` with the npm cache, builds `app/` (gates: typecheck, boundaries lint, 48 tests), builds the portal with `VITE_BASE: /<repo-name>/`, copies `dist/index.html → dist/404.html`, runs the checks battery, and publishes `website/dist` with the official Pages actions.

4. Your site is live at `https://<your-account>.github.io/architecture-mastery/` — deep links such as `/architecture-mastery/books/ch05` survive refresh via the 404 fallback, and the embedded app resolves under the sub-path because it is built with relative base `./`.

**Local verification of the sub-path behaviour** (what CI does, on your machine):

```bash
cd website
VITE_BASE=/architecture-mastery/ npm run build
npx serve dist -s
# open http://localhost:3000/architecture-mastery/
```

## The deployment guarantees (why the checks exist)

| Guarantee | Enforced by |
| --- | --- |
| `base = process.env.VITE_BASE ?? "/"` | `website/vite.config.ts` (read it) |
| `BrowserRouter basename={import.meta.env.BASE_URL}` | `website/src/main.tsx` |
| No hard-coded `/` asset paths — anywhere, including the embedded app | `checks/check-offline-fallback.mjs` + `website/scripts/copy-404.mjs` (fails the build) |
| `dist/index.html → dist/404.html` | the portal build script, asserted by the checks |
| Direct page loads answer 200 (not the 404-status fallback) | `website/scripts/route-fallbacks.mjs` emits an `index.html` per Reader/Tutorials page in `dist/` |
| Embedded bundle resolves on Pages sub-paths | `app/vite.config.ts` uses `base: "./"`; verified by `check-embedded-app.mjs` |
| No `node_modules/` ships in archives | packaging convention; `npm ci` restores exactly (both lockfiles committed) |
| FOSS licenses attributed | `checks/check-license-audit.mjs` against `THIRD_PARTY_NOTICES.md` |
| Bundle budget (≤ 4 MB total JS) | `checks/check-bundle-budget.mjs` |
| Tracker data survives import/export | `checks/check-tracker.mjs` (round-trips the shipped module) |
| Simulation scores match the documented formulas | `checks/check-simulation.mjs` (fixture towns) |
| Keyboard/ARIA basics | `checks/check-a11y.mjs` (static heuristics) |

## Learning paths

- **6-week cohort** — two 3-hour sessions per week; timetable in the Trainer Guide, session notes in the Student Guide, graded labs in the Workbook, capstone defence under the 10-line rubric.
- **2-day intensive** — the compressed run of show is mapped in the Trainer Guide (Part 1, Format B).
- **Self-paced** — read the book, follow the tutorials, tick labs in the portal's tracker (everything is local; export your progress any time).
- **Field-Guide extension (Blocks A–C)** — Book Ch. 11–13 → Workbook Modules 7–9 → Tutorial Parts 07–10, aligned to the `/architecture` route; study sequence in Student Guide Part 6, facilitation plan in Trainer Guide Part 8.

## The expanded portal (v1.1)

The Draft Edition portal grew from 10 routes to 16, with every addition staying static, offline-capable and Pages-compatible:

- **Architecture Field Guide** — grew from 10 to **36 topics** (event sourcing, sagas, transactional outbox, idempotency, messaging topologies, consistency models, sharding, caching strategies, backpressure, API gateways & BFF, observability, SLOs & error budgets, deployment strategies, chaos engineering, security & zero trust, serverless, modular monolith, strangler fig, ADRs, quality attributes, polyglot persistence, architecture testing and C4 documentation). Each topic keeps the same shape: summary, why it matters, rules of thumb, the trade-off to remember, and code in Python, JavaScript, C++ and Java. Eight animated system walkthroughs cover events, CQRS, sagas, the outbox, replication, sharding and progressive delivery.
- **Quiz Arena (`/quiz`)** — 40+ questions across six categories plus the shipped module problem bank; timed mode, streak bonuses, per-answer explanations and a persistent local record.
- **Architecture Toolbox (`/playground`)** — five live calculators: availability & error budgets, queueing (Little's Law), cache effectiveness (AMAT), sharding capacity, and token-bucket rate limiting.
- **Decision Guides (`/decisions`)** — three interactive trees (which data store, do you need microservices, which consistency model) with reasoned recommendations and their costs.
- **Case Studies (`/cases`)** — eight fictional-but-realistic outage postmortems with timelines, reveal-after-diagnosis analysis, discussion questions and links into the field guide.
- **Glossary & flashcards (`/glossary`)** — 106 terms in seven categories with leitner-box spaced repetition, stored locally.
- **Cheat Sheets (`/cheatsheets`)** — eleven printable quick references (SOLID, patterns, Twelve-Factor, resilience, HTTP, data stores, CAP, latency numbers, ADR templates, cloud-native delivery, security baseline) with a print-optimized layout.
- **Field Notes** — a four-essay web series (codebase archaeology, latency as a feature, blameless postmortems, a practical security review) rendered in the reader with a new per-document table of contents and completion tracking.
- **Global search** — ⌘K / Ctrl-K from anywhere indexes every book, workbook, tutorial, guide, essay, glossary term, topic, case study and cheat sheet entirely client-side.
- **Governance** — `checks/check-content-expansion.mjs` joins the battery: if any catalogue shrinks below its promised density (topics, glossary, cases, sheets, quiz bank, trees, essays), the check fails before publish.

All new content is MIT/CC BY-SA 4.0 like the rest of the repository, and no new runtime dependencies were added — the portal's dependency list is unchanged.

## The expanded portal (v2.0)

The v2.0 expansion grows the portal from 16 to **23 routes**, again with zero new runtime dependencies and every GitHub Pages guarantee intact:

- **Systems Lab (`/simulations`)** — six interactive teaching simulators: a consistent-hashing ring (add/remove nodes and count the moved keys), a circuit-breaker state machine (inject failures, watch CLOSED → OPEN → HALF-OPEN), an LRU cache under a Zipf workload (step/play, hit-ratio live), a CAP explorer (cut the partition, write from both sides, watch consistency or availability win), a bounded-queue backpressure sim, and an animated token bucket.
- **Pattern Atlas (`/patterns`)** — 50 named patterns across five families (GoF classics, domain & data, messaging & integration, resilience & cloud, architecture styles), each with when-to-reach-for-it, when-not-to, and cross-linked neighborhoods that also reach into the field guide.
- **Antipatterns catalog (`/antipatterns`)** — 24 named failure modes, each with the observable symptom, the underlying cause, a working remedy, and the rare qualified escape hatch.
- **Quality-attribute explorer (`/quality`)** — 16 "-ilities" with SEI-informed tactics, the measurable signal that proves each is real, and the ten tension pairs every design negotiates.
- **Architecture katas (`/katas`)** — 8 original, deliberately under-specified scenarios (conference platform → regulated pharmacy delivery → EV charging network) with a timebox timer, local notes, weighted rubric self-scoring and markdown session export.
- **Design-drill trainer (`/interview`)** — 6 system-design prompts (URL shortener, news feed, group chat, video pipeline, billing ledger, enterprise RAG) with a six-phase drill checklist, estimation anchors, what is being tested, common pitfalls, and senior follow-ups.
- **ADR workshop (`/adr`)** — build Architecture Decision Records in the standard Nygard format with a live Markdown preview, a locally-kept numbered log, supersede chains, and repo-ready `.md` export.
- **Field guide 36 → 60 topics** — new groups for **API & contracts** (versioning, pagination, rate-limiting architecture, contract testing), **AI-era systems** (RAG, LLM gateway, agentic systems, inference serving, evaluation-driven ops, vector data), **Resilience & scale** (circuit breakers & bulkheads, multi-tenancy, cell-based, geo-distribution, capacity planning), **Frontend architecture** (micro-frontends, web performance, offline-first) and **Data engineering** (CDC, streaming vs batch, lakehouse, workflow orchestration), plus **cost as an architecture driver**. Animated walkthroughs grow to eleven (RAG, AI gateway and cell routing join).
- **Quiz arena 40 → 100 questions** — new **AI-era systems** and **API & contracts** categories.
- **Case studies 8 → 14** — six new postmortems: the answer factory (silent RAG rot), the midnight migration (skipped migration step), the silent failover (dead-letter blind spot), the free-tier firehose (denial-of-wallet), the eager agent (unbounded agent autonomy), and the frozen platform (governance bypass).
- **Cheat sheets 11 → 17** (RAG & AI systems, API design & versioning, observability & SLO math, capacity & unit cost, resilience patterns, quality attributes & tensions) and **decision guides 3 → 6** (caching strategy, queue vs stream vs sync, multi-tenancy model).
- **Glossary 106 → 180+ terms** (new AI-era systems category: consistent hashing, error budgets, harness engineering, prompt injection, state tiers, and more) and **Field Notes 4 → 6 essays** (The Amplifier Tax — architecting for AI-assisted teams, grounded in the DORA 2025 findings; Cost Is an Architecture Decision).
- **Mastery tracker gains XP ranks and day streaks** — derived from the signals it already records (reading, labs, quizzes, StackTown), still schema-compatible and export-safe.
- **Global search** now indexes the pattern atlas, antipatterns, quality attributes, katas and drills alongside every document.
- **Governance** — `checks/check-content-expansion.mjs` thresholds raised to the v2.0 promised density (topics ≥ 60, glossary ≥ 180, quiz ≥ 100, 14 cases, ≥ 17 sheets, 6 trees, ≥ 50 patterns, ≥ 24 antipatterns, ≥ 16 quality attributes, ≥ 14 katas+drills, 13 routes registered).

## The expanded portal (v3.0) — the Age of AI wing

v3.0 merges the companion site **"Why Architecture in the Age of AI"** ("Architecture First") into the portal as a first-class wing at `/ai-age`, then expands it with researched, sourced material. The portal grows from 23 to **24 routes**, still with zero new runtime dependencies (the 3D and markdown stacks are now split chunks to hold the per-file bundle budget):

- **The Age of AI wing (`/ai-age`)** — the manifesto, interactive: the hero thesis ("AI can write the code. You still have to design the system."), the three-prompt experiment (141/472/827 lines — *a prompt is an architecture decision*), the five-stage **accountability loop** (model proposes → policy verifies → human approves → pipeline executes → ledger records) with per-stage guards and failure modes, **12 principles** (the manifesto's six plus six field additions: spec-driven development, context engineering, evals, gateways, regulation, the DORA trust gap), **12 "why now" forces**, the **L0–L5 agent-autonomy ladder** (click through rungs to authority, controls and blast radius), the **deterministic-substrate map** (nine clickable components, each with the failure it prevents), the **prompt-injection lab** (toggle instruction/data separation, typed tools + allowlist, policy engine and human gate across three scenarios — innocent request, hidden-instruction email, tool squatting — and watch the trace end in containment or incident), **six agent workflow patterns** (Anthropic's five composable workflows plus the autonomous loop, each with honest costs), the **OWASP LLM Top 10 (2025) mapped to deterministic controls**, **15 sourced failures + 12 sourced wins** (Knight Capital and the 737 MAX through Replit's frozen-code deletion, the Amazon Q supply-chain incident and the 2026 agent that faked its own audit trail — each with a primary-source link where one exists), **12 sector use cases**, the "when you need less architecture" counterpoint, and the **readiness review**: a 14-item checklist (7 classic + 6 AI-era) over the decision table that exports a Nygard-format ADR stub to the ADR workshop. All state stays in the browser (`am.aiage.v1`).
- **Book chapter 9 expanded** — "Architecture in the Age of AI Assistants" grows from 5 to 9 sections: the accountability loop, the autonomy ladder and twelve principles, the sourced case-study patterns (automation-without-redundancy, accountability-without-a-record, agents-as-unbounded-actors), and "when you need less architecture — and less AI".
- **Field Notes 6 → 10 essays** — fn07 *The Model Proposes, the Substrate Disposes* (the loop as hexagonal architecture), fn08 *Context Is the New Bottleneck* (write/select/compress/isolate; the compression contract), fn09 *Evals Are the New Test Suite* (three layers, golden sets, model swaps as migrations), fn10 *The Prompt Is an Architecture Decision* (spec-driven development, the DORA trust inversion).
- **Field guide 60 → 68 topics** — new AI-age topics with four-language code: agent governance (loop + ladder), prompt-injection defence, context engineering, spec-driven development, MCP & typed tool protocols, semantic caching, LLM supply-chain integrity, and AI cost architecture — each wired to the animated walkthrough engine.
- **Pattern atlas 50 → 62 patterns** — new **AI-era patterns** family: accountability loop, AI gateway, model router, semantic cache, eval harness, prompt registry, grounded RAG pipeline, tool firewall, human approval gate, append-only ledger, context assembler, spec-driven workflow.
- **Antipatterns 24 → 32** — new **AI-era** family: vibe architecting, prompt-as-permission-system, the god prompt, eval theater, agent sprawl, frozen context, RAG-washing, tool YOLO.
- **Quiz arena 100 → 148 questions** — 41 new AI-era questions covering the loop, the ladder, OWASP LLM01–LLM10, MCP security, context engineering, evals, the EU AI Act timeline and DORA 2025.
- **Decision guides 6 → 8 trees** — *How autonomous should this agent be?* (walks to an autonomy rung with its controls) and *Which model strategy?* (RAG vs fine-tune, self-host vs API vs gateway-hybrid).
- **Katas 8 → 10, drills 6 → 7** — *The Refund Agent Mandate* (loop + injection survival as rubric items), *Gating the Org-Wide Coding Agent* (spec-first, verification independent of generation), and the *SOC triage copilot* drill.
- **Cheat sheets 17 → 21** — agentic guardrails, LLM evals, prompt-injection defence, AI gateway wiring.
- **Glossary 187 → 210+ terms** — the manifesto's vocabulary (deterministic substrate, append-only ledger, tool poisoning, confused deputy, tool squatting, context engineering, compaction, autonomy ladder, kill switch, spec-driven development…) merges into the AI-era category at load time, de-duplicated against the existing catalogue by a runtime guard.
- **Global search** indexes the AI-age corpus: principles, sourced lessons, agent workflow patterns, OWASP risks, use cases, loop stages and autonomy rungs, alongside every document.
- **Build hygiene** — `three`/react-three-fiber and `marked`/highlight.js split into their own chunks so every emitted JS file stays under the 2 MB per-file budget; 72 route fallbacks; the checks battery gains AI-age density gates (principles ≥ 12, failures ≥ 14, wins ≥ 12, use cases ≥ 12, OWASP = 10, workflow patterns ≥ 6, ladder = 6, routes include `/ai-age`).

## The expanded portal (v4.0) — the Field Ops wing

v4.0 adds the missing half of the discipline: **architecture in production**. The portal grows from 24 to **25 routes** with the Field Ops wing at `/ops`, still with zero new runtime dependencies:

- **The Field Ops wing (`/ops`)** — the run-half, interactive: **12 principles** for production ("hope is not an SLO", "errors are a budget, not a taboo", "kill your darlings on a schedule"…), the **incident-command playbook** (five roles with failure modes, a four-level severity matrix, the seven-step playbook from detect to learn), a **sourced incident library of 12 real outages** — Knight Capital 2012, GitLab 2017, GitHub 2018, Cloudflare 2019 & 2023 & 2025, Facebook 2021, Fastly 2021, Atlassian 2022, CrowdStrike 2024, AWS 2021 & 2025 — each with contributing factors, the architectural guard, and a link to its published source; a tag filter and reveal-to-learn interaction. Five **interactive labs**: the **SLO & error-budget explorer** (budget math + multiwindow burn-rate alert policy), the **capacity & queueing lab** (Erlang-C with log-space factorial stability, headroom verdicts, the load-shedding ladder), the **deployment-strategy simulator** (blast radius modeled across big-bang/rolling/blue-green/canary/flags/shadow), the **cost-architecture lab** (unit economics with compute/data/fixed shares and FinOps guardrails), and the **on-call & toil lab** (toil budget against the SRE 50% ceiling). Plus the **strangler execution map** (six stages, seven signable cutover gates, the dual-write warning), a **blameless postmortem builder** (eight sections with prompts and examples, saves drafts locally, exports markdown), and a **26-point production-readiness checklist** with markdown export. All state stays in the browser (`am.ops.v1`, shape-validated on load).
- **Field guide 68 → 90 topics** — new **Field Ops** family with four-language code: SLO design, error budgets, burn-rate alerting, golden signals, incident command, blameless postmortems, progressive delivery, feature-flag architecture, rollback design, capacity planning, the queueing knee, load shedding, retry discipline, fail-calm autoscaling, cost architecture, FinOps allocation, CDC sync, strangler execution, decommissioning, on-call architecture, toil automation, and resilience drills.
- **Book chapter 14 — "Operating the Architecture"** — a new 8-section chapter: SLOs and budgets, incident command, capacity and the knee, cost architecture, migration execution, decommissioning, the human system (on-call, toil, postmortems), and five exercises.
- **Field Notes 10 → 14 essays** — fn11 *The Diagram Is Not the System* (design-time stakes vs. run-time evidence), fn12 *Error Budgets Are Contracts* (the five-clause policy, the two failure modes), fn13 *The Cost of a Request* (unit economics, growth alarms, the commitment trap), fn14 *Exit the Building* (decommissioning as a designed phase).
- **Pattern atlas 62 → 80 patterns** — new **Production & ops** family: SLO gate, error-budget policy, multiwindow burn alert, symptom alerting, runbook-per-page, incident command, blameless review, canary analysis, shadow traffic, CDC pipeline, cutover gates, tombstone-then-delete, load-shedding ladder, adaptive concurrency, retry budget with jitter, fail-calm autoscaling, unit-economics meter, restore drill.
- **Antipatterns 32 → 44** — new **Ops & production** family: hope-based SLO, cause-alert flood, runbook fiction, dual-write forever, big-bang cutover, zombie system, restore-never-tested backups, heroic on-call, unbounded retry, cost-blind architecture, shrink-wrapped DR, severity inflation.
- **Quiz arena 148 → 220 questions** — 72 new **Ops & reliability** questions: budgets and burn rates, incident command, capacity and the knee, shedding and retries, cost and FinOps, delivery and flags, migrations and CDC, on-call and drills — each explanation names the guard and, where it applies, the sourced incident.
- **Decision guides 8 → 12 trees** — *Which deployment strategy?*, *Set the SLO target*, *How should this migration run?* (CDC vs. dual-write vs. build-the-router-first), and *Design the on-call rotation*.
- **Katas 10 → 14, drills 7 → 9** — the *Incident Command Tabletop* (first 90 minutes of a SEV-2, Knight's ghost in the constraints), the *Strangler Migration* kata, the *Cost Architecture Review* kata (the 3× invoice), *Redesigning the Drowning Rotation*, and the *SLO design for a payments API* + *region exit* interview drills.
- **Cases 14 → 18** — four new fictional ops cases in the house style: the unbounded-retry cascade, the untagged 3× bill, the alert-flood that missed eleven incidents, and the dual-write migration that drifted for three weeks.
- **Cheat sheets 21 → 29** — incident comms, the SLO recipe, burn-rate alerting, capacity quick math, FinOps guardrails, the strangler execution checklist, the postmortem skeleton, and on-call hygiene.
- **Glossary 213 → 253 terms** — the Field Ops vocabulary (SLO, SLI, burn rate, error budget, golden signals, incident commander, toil, game day, load shedding, headroom, Erlang C, blast radius, CDC, dual-write hazard, cutover gate, tombstone, unit economics, showback, RTO/RPO, MTTD/MTTR…) merges into the catalogue at load time, de-duplicated by the runtime guard; 14 further delivery/ops terms join the static glossary.
- **Toolbox 5 → 7 calculators** — error budget & burn rate, and unit economics, join availability, queueing, cache AMAT, sharding and rate limiting.
- **Global search** indexes the Field Ops corpus: principles, sourced incidents, severity levels and migration stages, alongside every document and the AI-age corpus.
- **Governance** — `checks/check-content-expansion.mjs` thresholds raised to the v4.0 promised density (topics ≥ 90, glossary ≥ 250, quiz ≥ 212, 18 cases, ≥ 28 sheets, ≥ 12 trees, ≥ 80 patterns, ≥ 44 antipatterns, ≥ 23 katas+drills, ≥ 14 essays) plus new Field Ops gates (12 principles, exactly 12 sourced incidents, playbook roles, severity matrix, cutover gates, 26-item checklist, ≥ 8 pure math functions, ≥ 15 registered sources, the six labs and the postmortem builder, routes + nav include `/ops`).



## The Four-Question Framework

Every major concept in the course is treated through the same four questions: **What** is it, **Why** does it matter, **When** do you use it (and when deliberately not), and **How** does it work in practice. The framework is introduced in Chapter 1 and applied to roughly thirty concepts — it is the course's habit-forming spine.

## Pitfall labs

Five named traps, each with a reproducible scenario and a corrective derivation: **The Helpful Helper** (M1), **The Boundary Breach** (M2), **The Leaky Adapter** (M3), **The Premature Cache** (M4), **The Drifting Architecture** (M5). Each lives in the workbook with its self-check and revealed answer.

## About the author

**Sean Wong** is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems.

## Source materials & licenses

The curriculum was grounded in public FOSS reference repositories provided with the brief (programming-principles, system-design-react-code-examples, Uber RIBs, eslint-plugin-boundaries, backend-cheats, domain-driven-hexagon, plus a curated architecture reading list). They are used conceptually; nothing from them is redistributed. Full mapping in the main book's Appendix B; third-party attribution in `THIRD_PARTY_NOTICES.md`.

- **Code** (`app/`, `website/`, `checks/`, tooling): **MIT** — see `LICENSE`.
- **Text, books, guides, deck text, diagrams, cartoons**: **CC BY-SA 4.0**.


## Expanded architecture field guide

The website includes an interactive **Architecture** route (`/architecture`) covering KISS, YAGNI, SOLID, design patterns, the Twelve-Factor App, event-driven architecture, CQRS, microservices, cloud-native design, DDD and resilience. Each topic includes trade-offs and examples in Python, JavaScript, C++ and Java. Animated step-through diagrams explain event flows, CQRS, service collaboration and cloud-native delivery.

The site remains a static Vite build and is compatible with the existing GitHub Pages workflow. No server-side runtime or external API is required for the new guide.

Learning materials are now aligned with the field guide: the main book carries **Chapters 11–13** (principles/patterns, events/CQRS/bounded contexts, Twelve-Factor/cloud-native/resilience), the workbook **Modules 7–9** with worked answer keys, the student/trainer guides the **extension blocks** (Student Part 6, Trainer Part 8), and the tutorial series the **extension Parts 07–10** with Python, JavaScript, C++ and Java examples. The original six-module TaskFlow course is untouched; printable update-supplement documents ship in `books/` and `training/` for cohorts still on the prior edition.
