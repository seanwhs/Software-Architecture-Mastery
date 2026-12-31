# Student Guide — Architecture Mastery (Draft Edition)

Welcome to Architecture Mastery. Over six weeks (or two intensive days) you will build, govern and defend a real TypeScript application while learning the architecture discipline that keeps systems changeable under pressure. This guide is your companion: what to prepare, what each session covers, where to write your notes, and what to do after the course ends.

## Part 1 — Pre-Course Preparation Checklist

Complete all items before Session 1 (or Day 1 of the intensive). Budget 60–90 minutes.

```text
[ ] Node.js 22 LTS installed and verified:  node --version   → v22.x
[ ] npm 10+ verified:                       npm --version
[ ] Git configured (name, email) and a GitHub account ready
[ ] Clone the course repository:            git clone <course-repo-url>
[ ] app/ builds and tests pass:             cd app && npm ci && npm test
[ ] Portal runs locally:                    cd website && npm ci && npm run dev
[ ] Skim the main book Chapter 1 and this guide fully
[ ] Bring one system you own (or know well) to use in the worksheets
[ ] Portal account not needed — everything runs locally and offline
```

If any check fails: the troubleshooting matrix in the Trainer Guide covers the five common failures (Node version, lint plugin patterns, blank iframe, deploy 404, private-mode storage). Ask in the course channel early — setup problems are boring and fixable; leave them at the door.

## Part 2 — Module Summaries and Note-Taking Prompts

Each session pair maps to a module. The prompts are deliberately specific: write one sentence per prompt during the session; your answers become your own course digest and the raw material for your capstone ADRs.

### M1 — Architectural Foundations (Sessions 1–2)

What you will be able to do: define architecture as decisions, not folders; write a five-slot quality-attribute scenario; apply SOLID/KISS/YAGNI/DRY with named trade-offs; rank refactoring targets by fan-in × fan-out × churn.

Note prompts: *One decision in my own system that is a one-way door:* … *The module in my codebase with the highest fan-in:* … *A principle I have been applying without naming the attribute it buys:* …

Labs: coupling audit warm-up; Lab 1.1 (SOLID kata, graded); Lab 1.2 (coupling audit).

### M2 — Frontend Architecture (Sessions 3–4)

What you will be able to do: compose by vertical slices; place any piece of state on the ownership ladder; adapt Router/Interactor/Builder separation to logic-heavy screens; author a boundaries ruleset.

Note prompts: *Three state pieces in my current app and their correct tiers:* … *One cross-feature import I have shipped this year:* … *Where my team's boundary is drawn in the wrong place:* …

Labs: state-ownership exercise; Lab 2.1 (boundaries config, graded); Module 2 debug challenge.

### M3 — Hexagonal and Domain-Driven Backend (Sessions 5–6)

What you will be able to do: name rings by imports; build entities, value objects and aggregates around invariants; write use cases over ports; translate domain errors at the boundary.

Note prompts: *The invariant in my domain that lives in the wrong ring today:* … *Which of TaskFlow's four ports my service is missing and what breaks without it:* … *My service's test runtime and what it would be with fakes:* …

Labs: Lab 3.2 (aggregate worksheet); Lab 3.1 (port extraction — graded, the module's core skill).

### M4 — System Design Essentials (Sessions 7–8)

What you will be able to do: estimate with stated assumptions; choose load-balancing strategies for a skew; derive TTL, coalescing and fallback from a staleness budget; design a degradation contract.

Note prompts: *One endpoint of mine and its honest staleness budget:* … *What my service serves when the database is down (today — not the aspiration):* … *One call of mine that needs an idempotency key:* …

Labs: Lab 4.1 (estimation); Lab 4.2 (cache design — graded); StackTown scenarios in the portal.

### M5 — Governance (Sessions 9–10)

What you will be able to do: write a four-part ADR with an enforcement line; pick the right fitness-function instrument for a property; read a drift table; plan a strangler migration that never freezes delivery.

Note prompts: *The last decision my team re-litigated because nobody wrote it down:* … *One rule I own that nothing enforces:* … *My first strangler slice candidate:* …

Labs: Lab 5.1 (ADR — graded); Lab 5.2 (fitness functions); Challenge 5.3 (migration plan).

### M6 — Capstone (Sessions 11–12)

You extend TaskFlow with one feature — tags, sub-tasks, recurrence, or archive — through the full governed path. Checkpoint A (end of Session 11): domain tests green, lint clean. Session 12: adapters, embed, and the 15-minute defence. The rubric is in the workbook's Module 6 section — read it before you start, not after.

## Part 3 — Self-Assessment Checkpoints

After each module, answer its bank questions (portal → Tracker → module quiz; answers and explanations reveal after submission). Aim for 7/10 before moving on; the quizzes draw from the same problem bank the trainer uses in sessions, so difficulty matches the room. Two checkpoint flags matter beyond your own progress: **Checkpoint A** (capstone gate, Session 11) and the **course-complete flag** (all six module quizzes ≥ 7/10 + capstone rubric ≥ 14/20) — the tracker computes both and exports them with your data.

## Part 4 — The Glossary You Will Actually Use

Thirty-eight terms are defined in Appendix A of the main book; the twelve that do most of the work in reviews: **port, adapter, aggregate, invariant, value object, fan-in/fan-out, staleness budget, fitness function, ADR, one-way door, slider, degradation contract**. When a discussion stalls, find the term that names the disagreement — most architecture arguments are vocabulary failures in disguise.

## Part 5 — Post-Course Action Plan (30-60-90)

The full plan is in the workbook (Module 6); the commitments worth calendaring now:

- **Day 1–30:** run the coupling audit on your own codebase; adopt a boundaries taxonomy (warning-only); write your ADR-001.
- **Day 31–60:** flip one rule to blocking; give your two one-way-door decisions ADRs plus one fitness function each.
- **Day 61–90:** run the first quarterly architecture review from the drift table; schedule your first strangler slice.

Keep the repository: the embedded TaskFlow, StackTown simulator, problem bank and the checks battery remain useful after the course — they are yours to fork under the repository licenses.

## Part 6 — Architecture Field Guide Extension (Chapters 11–13 · Modules 7–9 · Parts 07–10)

This extension grows the six-module course with the material on the portal's `/architecture` field guide: design principles and patterns, distributed systems, and cloud-native delivery. Keep everything above — the setup checklist, the tracker, the capstone rules, the 30-60-90 plan — and add these blocks around it.

**New learning outcomes.** By the end of the extension you should be able to:

- Apply KISS, YAGNI and SOLID as trade-off heuristics rather than dogma.
- Select Strategy, Adapter, Factory, Observer, Decorator or Repository only when the design force warrants it.
- Design versioned events and idempotent consumers.
- Explain CQRS and distinguish it from event sourcing.
- Identify bounded contexts and decide when a modular monolith should remain a monolith.
- Audit Twelve-Factor practices and design timeouts, retries, circuit breakers, bulkheads and graceful degradation.
- Provide examples in Python, JavaScript, C++ or Java, in addition to the TaskFlow TypeScript implementation.

**Suggested extension sequence.**

| Study block | Read | Practice | Evidence |
| --- | --- | --- | --- |
| A — Design judgement | Book Ch. 11 | Workbook Module 7 | Pattern-fit decision note |
| B — Distributed systems | Book Ch. 12 | Workbook Module 8 | Event schema + idempotent consumer |
| C — Operations | Book Ch. 13 | Workbook Module 9 | Twelve-Factor audit + failure policy |

Self-paced learners: place the tutorials directly after the corresponding block — Part 07 with Block A, Part 08 with Block B, Parts 09 and 10 with Block B/C respectively.

**Language choice.** Use the language you know best for the first implementation, then compare the same contract in one additional language (the field guide shows every topic in four). Focus on behavior and contract compatibility, not syntax translation. The examples are illustrative: add validation, persistence, error handling and tests before production use.

**Updated self-check.** You are ready to move on when you can explain:

1. Why a simpler design is preferable today, and what evidence would change your mind.
2. How a duplicate event is handled safely.
3. What consistency delay a CQRS projection introduces.
4. Why a bounded context is not automatically a microservice.
5. What happens when a downstream dependency times out during peak load.

**Capstone extension.** Add one architecture-focused proof to your existing capstone: an ADR explaining a pattern or service-boundary decision; an event contract with an idempotent consumer; or a resilience policy with a failure-injection test. Do not add all three merely to increase feature count — choose one that demonstrates a real quality attribute and defend the operational cost.

## Part 7 — About the Author and Course Credits

Sean Wong is an Enterprise Architect, AI-Native Full-Stack Developer, and ACTA-certified Technical Trainer based in Singapore. He works at the intersection of agentic AI engineering and cybersecurity operations, designing secure, AI-augmented systems for high-stakes environments. Through training in Singapore and regulated industries, he helps engineers and technical leaders move from experimental AI pilots to resilient production systems. This course is a **Draft Edition** — content is complete and reviewed, and feedback from every cohort feeds the next revision. Source materials and further reading are catalogued in Appendix B of the main book.
