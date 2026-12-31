# Field Note 09 — Evals Are the New Test Suite

Unit tests made human-speed code changes safe to ship constantly. Evals do the same job for machine-speed behavior: a golden set of real inputs, scored outputs, thresholds that gate deploys. Without them, every prompt tweak, tool change and model update is a silent regression with a release date — and vendors do not send changelogs when they update a hosted model. Teams that feel "the AI got worse last week" are teams without a harness; teams with one *know*, in CI, which stage got worse and by how much.

## The three layers, tested separately

A retrieval-grounded feature fails in three different places, and each needs its own gate:

1. **Retrieval quality** — recall@k and MRR on a golden set of question → expected-source pairs. When the right documents stop being fetched, no amount of prompt tuning helps.
2. **Generation quality** — groundedness (does the answer cite what was retrieved?), schema validity, and task success on scored examples. This is where hallucination and overreliance live.
3. **End-to-end behavior** — the user-visible outcome: resolution rate, escalation correctness, cost per task. This is what the business actually buys.

Fusing them into one vibe-check metric is how teams misdiagnose for weeks: retrieval "works" (returns documents), generation "works" (returns text), and the product silently answers from the wrong section.

::: key Model swaps are migrations
Swapping an embedding model re-lands every vector in the index — it is a data migration, not a config flip. The safe sequence mirrors expand-migrate-contract: build the new index alongside, run the golden set against both, gate the swap on the delta, keep the rollback. The same discipline covers prompt changes (version them, gate them) and provider updates (pin versions; a silent upstream model change should trip your drift alarm, not your users).
:::

## What a golden set is — and is not

A golden set is a curated sample of *real* inputs with expected behaviors, versioned like code, reviewed like a fixture, and grown from incidents: every production failure becomes a case. It is not a handful of cherry-picked demos, and it is not "the evals we ran once." Calibrate any model-as-judge against human judgment before trusting it — an uncalibrated judge optimizes its own biases with great confidence.

::: deep Evals as fitness functions
The governance chapter defines a fitness function: an automated, objective check that the system still meets an architectural goal. Evals are exactly that for learned behavior — the same structure, the same CI placement, the same rule that a red gate either changes the decision or is consciously renegotiated. Teams that adopt this framing stop arguing about whether the prompt change "felt better" and start reading a delta. The tooling is younger than JUnit; the discipline is identical.
:::

## The cost, honestly

Golden sets are slow to build and never finished. Budget them like features: curation time per release, review time for judge calibration, storage and replay infrastructure. The return shows up as the incidents that do not happen — the provider update that would have dropped triage accuracy 4% gets caught in CI with a diff, not in production with a Tuesday. For regulated domains the math is not close: an eval gate is also your audit evidence that behavior was verified before shipping.

::: applied Start with twenty
Pick your feature's twenty most representative real inputs (pull from logs, not imagination), write the expected behavior for each, wire one scoring script into CI, and make it a merge gate. Twenty cases catch most single-change regressions. Grow the set by one case per incident, forever. It is unglamorous, it is the harness — and the harness is where the value of "AI" actually accumulates.
:::

Tests made refactoring possible; evals make *re-teaching the product* possible. Same idea, new substrate.

## Sources and further reading

- DORA, *State of AI-assisted Software Development* (2025) — AI as amplifier; low developer trust in output accuracy as the reason harnesses matter.
- OWASP GenAI Security Project, *Top 10 for LLM Applications 2025* — LLM09 Misinformation and LLM08 Vector/Embedding Weaknesses.
- The Age of AI wing in this portal — the OWASP-to-controls table and the accountability loop.
- Field guide in this portal: `eval-driven-ops`, `rag-architecture`, `inference-serving`.
