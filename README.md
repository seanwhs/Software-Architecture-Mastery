# Architecture Mastery

**Architecting Resilient Software — From Principles to Production.** A complete, FOSS educational ecosystem: a course book, a hands-on workbook with full answer keys, a multi-part build-along tutorial series, a slide deck with speaker notes, trainer and student guides, a built hexagonal reference application, a 3D systems simulator, and an interactive learning portal — one repository, publishable to GitHub Pages with a single workflow.

> **Draft Edition** — every artefact is complete and reviewed; the draft label marks a living text refined with each cohort. Code is MIT; text, books, guides, diagrams and cartoons are CC BY-SA 4.0. Everything runs offline and nothing ships proprietary.

---

## What you get

| Directory | Contents |
| --- | --- |
| `books/` | **Main Book** (13 chapters + glossary, source map, data dictionary appendices — Chapters 11–13 are the Architecture Field Guide extension) and **Companion Workbook** (Modules 1–9, 21 labs, worksheets, complete worked answer keys) — each as `.docx` + `.pdf`, plus clearly labelled update-supplement `.docx`/`.pdf` files from the curriculum alignment bundle |
| `tutorials/` | Parts 00–06 (TaskFlow spine): scaffold → domain ring → application ring → adapters & mock server → UI & portal embed → governance & deployment, plus the Field-Guide **extension Parts 07–10** (design principles & Strategy, event contracts & idempotency, CQRS & service boundaries, Twelve-Factor & resilience) with examples in Python, JavaScript, C++ and Java. Every step follows **Target → Concept → Implementation → Verification** |
| `training/` | **Slide deck** (42 slides, speaker notes on every slide) `.pptx` + `.pdf`, plus **Trainer Guide** (Parts 1–8 incl. the extension facilitation block) and **Student Guide** (Parts 1–7 incl. the extension sequence) (`.docx` + `.pdf`), and the clearly labelled guide/tutorial track update documents |
| `app/` | **TaskFlow** — the reference application: a hexagonal TypeScript task manager with a pure domain ring, six use cases over four ports, three swappable persistence adapters, an in-page mock server, 48 tests, and a boundaries lint config that enforces the architecture |
| `website/` | The **portal**: online reader (books + workbook + guides + tutorials + field notes, per-document table of contents, completion tracking, search, rigor toggles, syntax highlighting), the embedded live app with reset/sandbox controls, the StackTown 3D simulator, the **systems lab** (6 live simulators: hash rings, circuit breakers, LRU cache, CAP, backpressure, token buckets), the **pattern atlas** (50 mapped patterns with neighborhoods) and **antipatterns catalog** (24 failure modes with remedies), the **quality-attribute explorer** (16 -ilities + tension web), **architecture katas** (8 timed scenarios with rubric self-scoring) and the **system-design interview trainer** (6 drills), the **ADR workshop** (Nygard-format builder + local log + export), the **quiz arena** (100 questions, timed rounds, streak scoring), the **architecture toolbox** (availability, queueing, cache AMAT, sharding and rate-limit calculators), **decision guides** (six interactive trade-off trees), **fourteen outage case studies**, **180-term glossary with leitner flashcards**, **17 printable cheat sheets**, a dynamic content library (IndexedDB), global search (⌘K) across every document, and the mastery tracker (localStorage) with XP ranks, JSON/CSV problem-bank export and printable worksheets |
| `checks/` | Nine runnable verification scripts with explicit pass conditions (license audit, artifact audit, **content-expansion density audit**, bundle budget, offline fallback, tracker round-trip, ARIA heuristics, embedded-app smoke, simulation fixtures) |
| `content/` | The single source of truth for all course text (consumed by the document pipeline and the portal's reader), including the six-essay **Field Notes** series (`content/essays/`) |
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
