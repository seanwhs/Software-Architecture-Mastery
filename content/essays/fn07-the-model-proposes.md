# Field Note 07 — The Model Proposes, the Substrate Disposes

There is a sentence that fits on a badge and reorganizes an architecture: **the model proposes; the substrate disposes.** An LLM is a proposal engine — brilliant at plans, drafts and tool calls, probabilistic in everything it says, and credentialled by nothing. Everything that moves money, touches customer data or changes production belongs to the deterministic substrate: the policies, typed tools, pipelines and ledgers that verify, execute and record. When the two are confused — when a model's output *is* the system's action — every hallucination is a production incident and every audit finding begins with "the agent decided."

## The loop every consequential action goes through

The pattern has five stages, and it is the AI-age generalization of "validate at the boundary":

1. **Model proposes** — a structured plan, diff or tool call. Never an executed effect.
2. **Policy verifies** — typed schemas, allowlists, spend caps and business rules check the proposal before anything moves.
3. **Human approves** — consequential changes queue for a named, authenticated approver, with context, not a courtesy popup.
4. **System executes** — a scoped, idempotent, staged pipeline with rehearsed rollback. The agent runtime holds no production credentials.
5. **Ledger records** — an append-only, hash-chained record of proposals, verdicts, approvals and effects, queryable without archaeology.

::: key Why each stage is load-bearing
Skip the policy stage and no one can explain why a bad action was allowed. Skip the approval stage and accountability collapses — an auditor asks "who decided?" and "the model" is not an answer. Skip the pipeline and blast radius is whatever the agent can reach (the 2025 Replit incident deleted a live database during a declared code freeze because the freeze lived in the prompt, not the permissions). Skip the ledger and the trail gets reconstructed after the incident — by the same people it incriminates. Each stage is cheap; the incident that replaces it is not.
:::

## The costs of the substrate, honestly priced

The loop adds latency, a queue for approvals, and infrastructure to run. That is the price of doing business in regulated or consequential domains, and it is worth naming what it buys: an attacker who hijacks a proposal still meets a policy engine; an approver who is rushed still sees the proposal before it executes; an incident still leaves a ledger that reads like a story instead of a puzzle. Teams that skip the substrate usually priced the loop at zero and the incident at zero, too. Both prices are wrong.

::: deep Where hexagonal architecture shows up again
The substrate maps cleanly onto this book's rings. The context assembler and AI gateway are ports around the model — swap providers behind them. The policy engine and typed tools are application-ring guards — the domain never speaks raw HTTP to a model any more than to a database. The execution pipeline and ledger are adapters. Teams that internalized ports and adapters find the agent architecture unsurprising; teams that didn't are now rediscovering why the rings exist, at agent speed.
:::

## What to do Monday

Inventory every place a model output currently triggers an effect — an email sent, a row written, a deploy started. For each, decide its rung on the autonomy ladder (see the Age of AI wing): draft-only, read-only, bounded-with-approval, delegated-in-policy. Anything consequential and below the right rung gets moved up — a policy check inserted, a human gate added, a tool narrowed. Nothing else this month. The ladder conversation produces an ADR; the ADR produces the sprint.

::: applied The one-question review gate
For any AI feature in design, ask: *if this model is compromised or simply wrong, what is the worst thing it can do, and which component stops it?* If the answer is "nothing stops it, but it's a good model," the design is not done. Name the component (policy engine, tool scope, approval gate, budget) or name the rung change. The feature ships when the answer has an owner.
:::

The model proposes. The substrate disposes. The human approves. The ledger remembers. Everything else is prompt engineering.

## Sources and further reading

- The Age of AI wing in this portal — the accountability loop, the autonomy ladder and the prompt-injection lab.
- OWASP GenAI Security Project, *Top 10 for LLM Applications 2025* — LLM06 Excessive Agency is the failure this note describes.
- The Register (2025) — the Replit agent database deletion during a declared code freeze.
- Field guide in this portal: `llm-gateway`, `ai-agents`, `eval-driven-ops`.
