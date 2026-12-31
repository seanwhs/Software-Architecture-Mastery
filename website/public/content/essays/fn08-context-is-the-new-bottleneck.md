# Field Note 08 — Context Is the New Bottleneck

Compute stopped being the constraint; context became one. The context window is the model's working memory — finite, expensive, and shared by your instructions, the user's request, retrieved documents, tool results and conversation history. Whatever fills it displaces something else, and whatever silently pollutes it (stale pages, adversarial content, a leaked secret) steers every downstream token. "Context engineering" is the discipline of managing that budget deliberately: **write, select, compress, isolate** — and it is an architecture job, not a prompt trick.

## The four moves, as architecture decisions

**Selection.** What enters the window is a retrieval decision — and retrieval carries your entitlements. Filtering *after* ranking leaks forbidden chunks into the model; the ACL must shape the candidate set before it is ranked (the vector-store lesson: an index is a data store, with owners, contracts and access control).

**Compression.** Compaction summarizes a conversation nearing the limit and resumes from the summary; tool-result clearing drops payloads the next turn no longer needs. These are lossy operations on system state — they deserve the same scrutiny as a cache eviction policy, including tests on what survives.

**Isolation.** Sub-agents each get their own window; the orchestrator passes conclusions, not raw dumps. Isolation is the bulkhead pattern applied to tokens: one context poisoned does not mean every context poisoned.

**Persistence.** Memory that outlives a session is a data architecture: what is stored, who may read it, how it expires, and how it is corrected when wrong. A memory store is a database; treat it like one or it becomes a rumor mill with an API.

::: key The secret-sharing problem
Context is also a leak surface. Anything pasted, retrieved or tool-returned sits in a buffer that may be echoed into outputs, logged for debugging, or exfiltrated by a successful injection. The design stance is data classification: secrets never enter prompts (they live in configuration the composition root injects); prompt logs are regulated data with redaction and retention; and the retrieval path is entitlement-scoped so the window can only contain what the caller may see.
:::

## Why this matters more as agents grow

An agent that runs twenty tool calls generates twenty payloads of intermediate state. Without compaction and clearing, quality decays mid-run — the model "forgets" its goal while drowning in stale results — and cost grows with it. DORA 2025's amplifier framing applies: teams with disciplined context architecture get longer, cheaper, more reliable agent runs; teams without it get demonstrations that fail on the fourth step and bills that surprise on the first invoice.

::: deep The compression-contract analogy
Compaction is to agent state what expand-migrate-contract is to schemas: a lossy, deliberate transformation with a fidelity contract. Define what a summary must preserve (goal, decisions, open questions, failure history), test the contract on real runs, and monitor degradation — context windows fail gradually, then suddenly. The teams that instrument "tokens in, tokens out, task success" per stage can see the decay; the teams that don't just see "the agent got worse."
:::

## What to do Monday

Instrument before optimizing: log per-run token counts split by source (system, retrieval, history, tool results). Pick the largest slice and shrink it — usually stale tool results (clear them) or unstructured dumps (chunk and re-rank). Then add a fidelity test for any compaction you introduce. Two days of work; the agent that used to drift off-task after step six stops doing that.

::: applied A budget per feature, like a bundle budget
Frontend teams learned to treat kilobytes as a budget with CI enforcement. Treat tokens the same way: a per-feature context budget (and a per-run spend cap), enforced at the gateway, with an alarm when a "small" prompt change blows it. The budgets do not just cap cost — they force the context architecture to stay intentional as the feature grows.
:::

The prompt is the interface; the context is the state. Interfaces get reviewed — state needs architecture.

## Sources and further reading

- LangChain, *Context Engineering for Agents* — the write/select/compress/isolate frame.
- Anthropic, *Context engineering: memory, compaction, and tool clearing* — production mechanics.
- Weaviate, *Context Engineering — LLM Memory and Retrieval for AI* — the memory-architecture view.
- Field guide in this portal: `rag-architecture`, `vector-data`, `llm-gateway`, `ai-agents`.
