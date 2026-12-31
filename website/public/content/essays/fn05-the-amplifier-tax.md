# Field Note 05 — The Amplifier Tax

Every capability an organization already has, AI makes stronger. Every dysfunction it already has, AI makes more expensive. That is the 2025 DORA report's central finding, and it is quietly the most architecturally consequential sentence published this decade: **AI is an amplifier, not an equalizer.** Teams with healthy platforms, clear boundaries and fast feedback loops compound their gains. Teams without them now produce their existing mess at a rate no review process was designed for. The gap between the two is what this note calls the amplifier tax — and architecture is where it is paid.

## Why generation got cheap and judgment did not

Code generation dropped toward zero marginal cost. Everything downstream of generation — review, integration, verification, operation — did not. A developer who once produced three reviewed pull requests a week may now produce fifteen; the review bottleneck, the staging environment, the flaky end-to-end suite and the on-call rota all feel the difference. The naive response is to add reviewers or slow the pipeline down, which converts the amplifier's gain back into queueing. The architectural response is different: **make correctness cheap to verify, so throughput can rise without safety falling.**

::: key The shift from convention to mechanism
When humans wrote all the code, architectural intent could live in conventions — a wiki page, a style guide, a senior engineer's memory. Conventions worked because generation was slow enough for humans to socialize each change. When generation is fast and voluminous, conventions are the bottleneck and the leak. The intent must move into mechanisms: fitness functions in CI, dependency-direction lint rules, contract tests, bundle budgets, SLO gates. A machine cannot read your wiki page about module boundaries; a lint rule, it can read every time.
:::

## The five moves that make AI an asset instead of a tax

**1. Fitness functions before volume.** If any architectural property matters to you — coupling direction, bundle size, API compatibility, tenancy isolation — express it as an automated check now. This was always good practice (see the Governance module); under AI-assisted volume it is the difference between drift you catch in seconds and drift you catch in production.

**2. Platforms as the paved road.** DORA's 2025 research is explicit that platform engineering is the foundation the amplification compounds on. A platform team that ships a one-command golden path — new service scaffold, observability wired, security defaults, deploy pipeline — makes the *easy* path and the *correct* path the same path. Without the paved road, every generated service invents its own.

**3. Small, reviewable increments.** The unit of change matters more than the speed of change. Encourage agents and humans alike to produce small diffs against stable seams. A thousand-line diff is unreviewable regardless of who wrote it; the architecture that enables review is one whose seams make small diffs meaningful.

**4. Verification as a first-class work product.** Tests, contract suites, evals and load scripts stop being "QA overhead" and become the load-bearing structure. Budget time for them as features, not favors. The teams drowning under AI volume are almost always the teams whose test suites were already aspirational.

**5. Harness engineering for anything model-shaped.** Where AI appears in the product — copilots, agents, RAG features — the differentiator is the scaffolding, not the prompt: typed tools with least privilege, evaluation sets that gate changes, budgets that bound loops, traces that make every decision auditable. The prompt is a string; the harness is the product. (The field guide's AI-era topics carry the mechanics; the principle is this: the model is a dependency, and dependencies get architecture.)

::: deep What actually changes in the architect's job description
The job shifts from *deciding* to *encoding the conditions under which deciding is safe*. Concretely: fewer architecture-review meetings, more fitness functions; fewer diagrams-of-record, more drift dashboards; fewer "standards documents", more paved roads that make the standard the default. If your governance only works when every change is read carefully by a senior human, it will fail at AI speed — and it was probably already failing quietly at human speed.
:::

## The honest costs

Amplification has a shadow side worth naming. Generated code increases *apparent* velocity, which can mask real architecture decay: modules multiply, boundaries blur, and the codebase's entropy rises faster than anyone's mental model of it. Evaluation debt grows too — for product features, behavior you cannot unit-test needs golden sets and gates, which are slower to build than prompts. And the review floor is a real floor: total review capacity is finite, so volume must be spent where it compounds (seams, contracts, domain logic), not where it evaporates (boilerplate, speculative abstraction — YAGNI applies double when code is cheap).

::: applied One sprint, five checks
Pick one architectural property your team argues about. Write the fitness function for it this sprint and wire it into CI. Then pick your most painful manual process (env provisioning, deploy approval, dependency upgrade) and pave it: one command, sane defaults, no ticket. Measure nothing else. If AI volume rises next quarter — and it will — these two investments are what convert it from a tax into a tailwind.
:::

The amplifier framing ends the lazy debate ("will AI replace architects?") and replaces it with a better one: when generation is free, what is scarce? Judgment, boundaries, verification, and the taste to know which complexity is load-bearing. Those were always the architect's job. Now they are measurable.

## Sources and further reading

- DORA, *State of AI-assisted Software Development* (2025) — the amplifier finding and platform-engineering foundation.
- InfoQ, *Software Architecture and Design Trends Report* (2025) — AI gateways, harness engineering, continuous verification as early-adopter territory.
- The field guide in this portal: `adr`, `quality-attributes`, `rag-architecture`, `llm-gateway`, `ai-agents`, `eval-driven-ops`.
