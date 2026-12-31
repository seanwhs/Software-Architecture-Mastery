# Field Note 10 — The Prompt Is an Architecture Decision

Give three teams the same goal — "build a support chatbot" — and three different phrasings of the prompt. One produces a FAQ lookup, one hundred and forty-one lines across two files. Another asks for structured JSON, four hundred and seventy-two lines, a schema, retries, a fallback generator. The third hands the agent tools: eight hundred and twenty-seven lines, six files, a tool registry, an agent loop, a state store. Nothing in the codebase was decided by an architect; every consequential structure was chosen by the wording of a prompt. **A prompt is an architecture decision** — made by whoever typed it, reviewed by no one, recorded nowhere.

## From vibe to spec

The fix is not banning prompts; it is promoting them. Spec-driven development (the pattern behind GitHub's Spec Kit and AWS's Kiro) makes the specification the source of truth and the prompt a rendering detail: constitution (the invariants), spec (the outcome), plan (the technical approach), tasks (the decomposition). Generation happens against the spec; review checks the code against the same spec. The specification is written by a human with authority; the wording that follows is just an implementation.

This book has already taught the shape: every TaskFlow tutorial part states **Target → Concept → Implementation → Verification** before any code exists. That is spec-driven development under another name — and in the AI era the verification clause is the load-bearing one. "Add a CompleteTask use case" is a wish; "add a CompleteTask use case that returns Result<Task, DomainError>, publishes TaskCompleted, and passes these four use-case tests against the in-memory fake" is a specification a machine can iterate against and a reviewer can check mechanically.

::: key What vibe coding actually costs
Vibe coding is fine for throwaway prototypes — the honest version has a rewrite date. The cost arrives when generated architecture hardens: a speculative database chosen by a prompt, a retry loop nobody reviewed, a tool router with unscoped authority. Agents copy whatever they find; one flawed pattern spreads across twenty modules in a single pull request. The amplification rule applies to architecture as much as to code: AI makes the existing design culture stronger — including the absence of one.
:::

## Reviewing prompts like decisions

Treat every prompt that shapes structure as a versioned artifact: in the repo, diffed in review, tested by evals, rolled back like code. Ask the same questions the ADR workshop asks — what forces does this wording encode? what would change it? who approves? The decision table from the Age of AI wing applies verbatim: boundaries, data ownership, contracts, consistency, security, operations — plus the AI-era rows: which rung of the autonomy ladder, what gates the behavior change, what bounds the loop.

::: deep The DORA trust inversion
DORA's 2025 research found developers largely *distrust* AI output accuracy — yet adoption keeps rising. That pairing is not hypocrisy; it is the reason spec-first works. Teams do not trust the generator; they trust the verification loop around it. A spec turns generation into something reviewable by construction: the reviewer compares artifacts against a written intent instead of divining intent from code. The organizations that report AI amplifying quality are the ones whose platforms make that loop cheap.
:::

## What to do Monday

Pick the next non-trivial AI-assisted change. Before prompting, write the spec in four sentences: what it is, why it matters, when it applies, how it is verified. Attach the verification clause to real tests. Diff the prompt that implements it. When the change lands, save both the spec and the prompt next to the ADR. Three changes in, the team will start writing specs unprompted — because the fourth change is faster that way.

::: applied The read-aloud test
Before sending any structural prompt, read it aloud and ask: *does this sentence contain an architecture decision I would sign?* "Add retries" — which policy? "Store the results" — who owns that table? "Use tools" — which rung of the ladder? If the answer is "whatever the model picks," the decision has not been made; it has merely been outsourced. Make it, write it down, and let the prompt carry it out.
:::

The companies that win the AI era will not be the ones with the best prompts. They will be the ones whose architecture survives everyone's prompts.

## Sources and further reading

- GitHub Spec Kit — constitution → spec → plan → tasks; Martin Fowler's *Understanding Spec-Driven Development* for the honest tour.
- DORA, *State of AI-assisted Software Development* (2025) — the amplifier finding and the trust data.
- The Age of AI wing in this portal — the three-prompt experiment and the decision table.
- Field guide in this portal: `adr`, `ai-agents`, `eval-driven-ops`.
