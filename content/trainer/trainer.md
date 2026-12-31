# Trainer Guide — Architecture Mastery (Draft Edition)

This guide equips the facilitator for all three delivery formats of the Architecture Mastery course. It contains the run-of-show timetable, slide-by-slide facilitation cues, live-demo scripts, the misconception matrix, the troubleshooting matrix, and grading notes for every assessed artefact. Pair it with the Student Guide (learner-facing) and the slide deck (the projection surface).

## Part 1 — Run of Show

### Format A: 6-week cohort (default) — 12 sessions × 3 hours

| Session | Module | Focus (from the deck) | Core lab (graded) | Watch for |
| --- | --- | --- | --- | --- |
| 1 | M1 | What architecture is; quality attributes; drift case | Coupling audit warm-up | defining "architecture" as only folders |
| 2 | M1 | SOLID with judgement; KISS/YAGNI/DRY tensions | Lab 1.1 SOLID kata | dogma (abstraction without an attribute) |
| 3 | M2 | Composition; state-ownership ladder | State-ownership exercise | treating all state as "Redux vs not" |
| 4 | M2 | Vertical slices; RIBs adaptation; boundaries | Lab 2.1 boundaries config | config cargo-culting without a policy |
| 5 | M3 | Hexagon; value objects; aggregates | Lab 3.2 aggregate worksheet | aggregates as "one class per table" |
| 6 | M3 | Use cases; events; error strategy | Lab 3.1 port extraction | mocking instead of fakes |
| 7 | M4 | Estimation; load balancing | Lab 4.1 estimation | precision theatre (fake decimals) |
| 8 | M4 | Caching; queues; consistency | Lab 4.2 cache design | TTL as folklore ("5 minutes is standard") |
| 9 | M5 | ADRs; fitness functions | Lab 5.1 ADR writing | essay-style ADRs without enforcement |
| 10 | M5 | Strangler; drift metrics; review gates | Lab 5.2 + 5.3 | migrations planned as freezes |
| 11 | M6 | Capstone sprint: domain + application | Checkpoint A | ports skipped "for speed" |
| 12 | M6 | Capstone sprint: adapters, embed, defence | Defence (rubric) | feature-count scoring instead of trade-off scoring |

Session rhythm (3 h): 20 min recap quiz (problem bank module slice) → 60–70 min concept block with demo → 15 min break → 60 min lab → 20 min debrief mapping lab → principle → attribute. Checkpoint A (session 11) gates the defence: domain tests green and lint clean before session 12 begins.

### Format B: 2-day intensive

Day 1 = sessions 1, 2, 3, 5, 6 (front-load M1+M2 morning, M3 afternoon; drop the warm-up audit, keep both graded labs). Day 2 = sessions 7, 8, 9, 10 compressed (estimation and cache labs merged into one graded worksheet), then capstone as a 3-hour evening build with the defence on the morning after. The rubric is unchanged; announce that compression openly — the labs lost are the two marked "optional" in the workbook index.

### Format C: Self-paced

Learners follow tutorials → book → workbook in order; the portal's mastery tracker substitutes for session quizzes (self-check answers revealed on completion). Facilitators running asynchronous cohorts should grade the capstone asynchronously against the same rubric and require the defence as a recorded video or written Q&A.

## Part 2 — Slide-by-Slide Facilitation Cues

| Deck section | While showing | Say / do | Common question you will get |
| --- | --- | --- | --- |
| Title + About the Author | cover | Two-sentence credibility intro; set the contract: labs are graded, questions welcome anytime | "Is this a React course?" — no; frontend is one module of six |
| Course map | 01–02 | Walk the six modules; point at prerequisite chips; promise the capstone by name (TaskFlow) | "Can I skip M1?" — only with the placement quiz at 9/10 |
| M1 Quality attributes | 03–05 | Have learners write one scenario for their own system; cold-call two | "Who defines p95?" — the SLO owner; the architect drafts |
| M1 SOLID | 06–08 | Live-edit the PricingService slide listing; break it on purpose | "Isn't this over-engineering?" — show the YAGNI counter-slide |
| M2 State ladder | 09–11 | Run the ladder as a table exercise: 8 states, teams place them | "Why URL for search?" — shareability; show the reader route live |
| M2 Boundaries | 12–13 | Live-demo: add the violation import, run lint, show red; fix together | "Who maintains this config?" — the boundary owner in CODEOWNERS |
| M3 Hexagon | 14–17 | Draw the rings on the whiteboard as the slide animates; name each port's swap | "Is this just clean architecture?" — same dependency rule; different vocabulary and emphasis |
| M3 Lab P3 demo | 18 | Run the leaky→clean diff from the lab console; show the 12 ms test run | "When is hexagon overkill?" — thin CRUD shells; slide has the contraindication |
| M4 Estimation | 19–20 | Do the 20k-read/s sum live; make assumptions explicit and mockery-proof | "Real numbers?" — all illustrative; the habit is the point |
| M4 Caching | 21–23 | Run the P4 simulator: move TTL, show stampede amplitude | "Cache everything?" — read the degradation contract slide aloud |
| M5 ADR | 24–26 | Write a real ADR on screen in 4 minutes; enforcement line included | "Who approves?" — CODEOWNERS; the decision, not the essay |
| M5 Fitness | 27–28 | Show all three instruments from Lab 5.2 mapped to properties | "What about runtime architecture?" — mention policy tests as the advanced case |
| M6 Capstone | 29–33 | Walk the extension menu; read the build contract aloud; show the checks battery | "Can I do two extensions?" — one, deep, defensible |
| Close + 30-60-90 | 34 | Assign the plan as calendar entries, not aspirations | "What do I read next?" — Appendix B list |

## Part 3 — Live Demo Scripts (tested)

**Demo D1 — Boundaries in 3 minutes (sessions 4, 10).** `cd app && npx eslint src` (green). Add to `src/domain/task.ts` one line: `import { LocalStorageTaskRepository } from "../infrastructure/local-task-repository";`. Re-run lint: red with the element-types message. Delete, re-run: green. Narrate: "the rule travels with the repo — new joiners inherit the architecture on clone."

**Demo D2 — The 12-millisecond test suite (sessions 6, 11).** `cd app && npm test`. Show the run time; open `complete-task.test.ts` and point at the in-memory fake and the `FixedClock`. Kill the wifi deliberately: "every test in this suite just proved it needs no server."

**Demo D3 — Stampede simulator (session 8).** Portal → Lab → StackTown (or the workbook's P4 simulator): TTL 60 → expiry burst; add jitter; add single-flight; show origin concurrency meter collapsing. Map each knob to the Lab 4.2 answer lines.

**Demo D4 — Sandbox embed (session 12).** Portal → Lab route: create/complete tasks; click Reset (state clears, banner persists); open View Source deep link to the tutorial part that built the visible screen. "This is what your capstone deploys to."

## Part 4 — Misconception Matrix

| Misconception (heard as…) | Root cause | Corrective move |
| --- | --- | --- |
| "Architecture = folder structure" | Visible artefact confusion | Scenario exercise: give a folder-only claim and ask which attribute it buys |
| "More layers = more architecture" | Ceremony worship | Show TaskFlow's 3 rings vs a 6-layer forward-only chain; count the seams that earn rent |
| "Interfaces for everything" (OCP misuse) | Fear of editing | YAGNI counter: add the port when the second implementation or roadmap item exists |
| "Mocks everywhere" | Test folklore | Demo D2: fakes + contract tests; show mock-heavy suites that break on refactor |
| "Aggregates = tables" | ORM habits | Lab 3.2 worksheet; the "no aggregate needed" answers are the teaching moment |
| "TTL 5 minutes because standard" | Folklore transfer | P4 simulator; TTL derives from the staleness budget, always |
| "ADRs are essays" | Process theatre | 4-minute live ADR (Part 2 cue); enforcement line is the graded part |
| "AI code needs no review" | Speed intoxication | Chapter 9 loop: sandbox branch → checks → owner acceptance; show one leaked-suppression example |
| "Governance slows delivery" | Governance-as-meetings | Drift table + CI gates: the 11-week decay replay is the counter-story |

## Part 5 — Troubleshooting Matrix

| Symptom in lab | Likely cause | Fix |
| --- | --- | --- |
| `npm test` fails on clean clone | Node version below 22 | `nvm use 22` (Student Guide prep checklist has the install) |
| Lint plugin "element types not found" | include-pattern misses `.tsx` | Check `boundaries/include`; the shipped config covers both extensions |
| Embedded app blank in portal | bundle built with base `/` | Rebuild app with `base: "./"`; check `website/public/app/index.html` uses relative URLs |
| Portal deploy 404s on refresh | SPA fallback missing | `dist/404.html` copy step; run `checks/check-offline-fallback.mjs` |
| localStorage sandbox silently loses tasks | private-mode quota | Expected path: banner + in-memory fallback; verify `sandboxBanner` config is true |
| StackTown canvas black | WebGL blocked in VM | Fallback: 2D score table renders beside canvas; check facilitator notes on session 12 |
| Cohort behind on session 8 | M3 labs ran long | Cut the M2 debug challenge, keep both graded labs; re-balance at session 9 |
| Capstone too large | two extensions chosen | Enforce one; park the second as the "future ADR" line in the defence |

## Part 6 — Grading Notes

**Concept quizzes** (sessions 1–10, 10 items each): pass at 7/10; item sources are the problem bank module slices (Q101…Q610). Review only missed items; answers and explanations are in the bank for learner self-study after the session.

**Labs:** graded complete/incomplete + one quality note. The two worth real attention are Lab 3.1 (does the extraction actually move transport out of the domain?) and Lab 5.2 (does each fitness function name rule, threshold, failure action?). Partial credit rule: wrong instrument with right reasoning scores higher than right instrument with cargo-culted config.

**Capstone defence:** score with the ten-line rubric (Trainer marks live; learner self-assessment predicts it — mismatches are themselves diagnostic). Pass ≥ 14. Distinction ≥ 18. The three defence questions every capstone receives are in the main book Chapter 10.4; ask at least one of them verbatim for cohort comparability.

**Cheating/AI policy:** generated code is welcome; generated *understanding* is not. The defence is the detector — a learner who cannot name their own slider invoice gets the rework conversation, not a score.

## Part 7 — Facilitator Preparation Checklist

```text
[ ] 14 days before: clone repo; run npm ci in app/ and website/; run the checks battery
[ ] 7 days: run all four demos (D1–D4) on the training room projector/laptop
[ ] 3 days: print or share the Student Guide; confirm cohort Node 22 installs
[ ] 1 day: load the deck; verify speaker notes render; check the portal URL for the room
[ ] Session 0 of each day: mastery tracker demo (export/import) as the icebreaker
```

## Part 8 — Architecture Field Guide Extension (Facilitation Update)

This block adds three teachable extensions to the six-module delivery plan. It does **not** replace the original session plan, labs, capstone rubric, or run of show — it layers onto them, aligned to the portal's `/architecture` field guide.

### Integration map

| Existing course area | Add this extension |
| --- | --- |
| Module 1 — Principles | Book Ch. 11 · Workbook Module 7 · Tutorial Part 07 |
| Module 3 — Domain and application | Book Ch. 12.2–12.3 |
| Module 4 — System design | Book Ch. 12.1 · Module 8 · Tutorial Part 08 |
| Module 5 — Governance | Book Ch. 13 · Module 9 · Tutorial Parts 09–10 |
| Module 6 — Capstone | Demonstrate one event flow, one resilience behavior, and a deployment decision |

### Facilitation plan

| Block | Suggested time | Core material | Learner evidence |
| --- | ---: | --- | --- |
| A — Design judgement | 90 min | KISS/YAGNI/SOLID and pattern selection | Module 7 decision note |
| B — Distributed systems | 120 min | Events, idempotency, CQRS, service boundaries | Event schema and consumer |
| C — Cloud operations | 120 min | Twelve-Factor, cloud-native delivery, resilience | Audit and failure policy |

Scheduling: for a 6-week cohort, distribute these as short extensions after Modules 1, 3/4, and 5. For a two-day intensive, use them as optional advanced labs or replace equivalent ungraded discussion time. For self-paced learners, place them after the corresponding book chapters.

### Facilitation cues

**Block A — Design judgement.** Ask learners to remove speculative abstractions from a one-format exporter (Lab 7.1). Then introduce a second *real* format and ask what changed. Emphasize that YAGNI does not remove security, accessibility, or operational requirements. In the pattern exercise, require learners to name both the force and the cost before the pattern name counts.

**Block B — Distributed systems.** Draw the event path from producer through broker to two consumers. Ask what happens if delivery is duplicated, delayed, reordered, or replayed. Demonstrate the crash window between an external side effect and inbox persistence (Lab 8.2). Explain that CQRS does not require event sourcing and that projections create observable freshness behavior the UI must surface.

**Block C — Cloud-native operations.** Have teams audit one service against the Twelve Factors using evidence, not labels (Lab 9.1). Inject a slow dependency and ask learners to set a deadline, retry budget, and fallback (Lab 9.2). Make clear that retries can amplify load and that Kubernetes is not synonymous with cloud-native architecture.

### Extension assessment

Score each extension block on:

- **Reasoning (0–2):** names the quality attribute and trade-off.
- **Correctness (0–2):** contract and failure behavior are technically coherent.
- **Evidence (0–2):** includes a test, metric, policy, or reproducible experiment.
- **Proportionality (0–2):** avoids unnecessary architecture and operational ceremony.

Suggested pass: 6/8. Do not reward a pattern name without a justified design force.

### Misconceptions to surface (extension rows)

| Claim | Correction |
| --- | --- |
| "YAGNI means ignore future risk." | Known security, privacy, accessibility, and resilience requirements remain mandatory. |
| "SOLID means interface for every class." | Apply at meaningful change and substitution seams. |
| "Events guarantee exactly-once processing." | Delivery and side-effect semantics require idempotency and coordination. |
| "CQRS is event sourcing." | They are separate choices; CQRS can use ordinary persistence. |
| "Microservices are always more scalable." | They add network, operations, and data-consistency costs. |
| "Cloud-native means Kubernetes." | It is an operating model; choose the simplest adequate platform. |
| "Retries make systems resilient." | Unbounded retries can turn partial failure into overload. |

### Trainer preparation (extension)

```text
[ ] Read Book Ch. 11–13 and run Workbook Modules 7–9 yourself
[ ] Prepare one example of a justified abstraction and one of over-engineering
[ ] Prepare a duplicate-event exercise and a dependency-timeout exercise
[ ] Ensure learners can run the four-language examples, or clearly label pseudocode and missing production concerns
[ ] Keep the existing TaskFlow capstone scope intact: ask for one defensible architecture proof, not feature accumulation
```
