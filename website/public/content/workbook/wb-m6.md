# Module 6 — Capstone Worksheet, Rubric and Self-Assessment

## Capstone Planning Worksheet (complete before coding)

| Artefact | Your answer |
| --- | --- |
| Extension chosen | tags / sub-tasks / recurrence / archive (one only) |
| Quality scenario (5 slots) | stimulus / environment / artefact / response / response measure |
| Slider moved | what you buy / what you pay |
| ADR number + title | ADR-0XX — … |
| New/changed invariants | list each as a domain rule |
| Ports touched | ideally none; if a signature changes, why |
| New tests through ports | count and names |
| Fitness function guarding the decision | rule / threshold / failure action |
| Deployment checks re-run | the six-line battery from Chapter 10.3 |

## The Ten-Line Rubric (as used in the defence)

| # | Criterion | What "meets" looks like |
| --- | --- | --- |
| 1 | Domain purity | zero ring-crossing imports; lint green |
| 2 | Ports completeness | all four ports used; no `Date.now()`/`Math.random()` in core |
| 3 | Adapter swap safety | feature runs in memory/localStorage/api modes unchanged |
| 4 | Invariant enforcement | every rule is a domain check, testable without UI |
| 5 | Test quality | use-case tests through fakes; contract suite extended if shape changed |
| 6 | Error strategy | typed domain errors; transport mapping at the boundary |
| 7 | Boundary cleanliness | zero suppressions; suppressions would carry ADR refs |
| 8 | Deployment correctness | base "./", 404 copy, bundle budget, checks battery green |
| 9 | ADR quality | context, decision, consequences, enforcement line |
| 10 | Defence clarity | trade-offs named with sliders; questions answered with evidence |

Scoring: each line met = 2, partially = 1, missing = 0; 18+/20 is pass-with-distinction, 14+ passes. Facilitators mark live during the defence; the self-assessment below predicts your own score before the session.

## Self-Assessment (tick before the defence)

```text
[ ] I can name the ring of every file I touched, by imports, not by folder name.
[ ] My new rules fail with typed errors my UI maps to human sentences.
[ ] My tests run offline, in milliseconds, against fakes.
[ ] My ADR would let a new joiner act without asking me anything.
[ ] I know what my feature costs (indirection? latency? staleness?) — the invoice is written.
[ ] The checks battery passes on my machine, and I have run it.
```

## Post-Course 30-60-90 Action Plan

**Day 1–30:** run the coupling audit (Lab 1.2) on your own codebase; adopt a boundaries element taxonomy warning-only; write ADR-001 for the boundary decision. **Day 31–60:** flip the boundaries rule to blocking; give your two most expensive one-way-door decisions their ADRs and one fitness function each; instrument the four drift metrics into your team dashboard. **Day 61–90:** run the first quarterly architecture review from the drift table; schedule your first strangler extraction with the five moves; revisit this workbook's Module 4 worksheets against your real traffic — the numbers you estimated will now have dashboards to argue with.

::: key
The capstone's hidden criterion is habit formation: the rubric lines are simply the reflexes of a governed codebase — pure core, ports everywhere, rules that execute, decisions that persist. When those reflexes feel cheaper than their alternatives, the course has done its job.
:::
