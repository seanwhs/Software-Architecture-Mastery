/** Interactive decision guides — small decision trees with reasoned recommendations. */

export interface DecisionOption {
  label: string;
  note?: string;
  next: string; // node or leaf id
}
export interface DecisionNode {
  id: string;
  kind: "question";
  question: string;
  hint?: string;
  options: DecisionOption[];
}
export interface DecisionLeaf {
  id: string;
  kind: "leaf";
  verdict: string;
  tone: "good" | "caution" | "neutral";
  reasons: string[];
  cautions?: string[];
}
export type DecisionEntry = DecisionNode | DecisionLeaf;

export interface DecisionTree {
  id: string;
  title: string;
  kicker: string;
  intro: string;
  root: string;
  entries: DecisionEntry[];
}

export const DECISION_TREES: DecisionTree[] = [
  {
    id: "data-store",
    title: "Which data store?",
    kicker: "Decision guide 01",
    intro: "Pick the storage model from access patterns and invariants — not from fashion. Answer the questions in order; the guide converges on a store family with reasons and cautions.",
    root: "q1",
    entries: [
      { id: "q1", kind: "question", question: "Must an invariant hold across many rows at once (e.g. balance ≥ 0, unique email, no double booking)?", hint: "Think: 'if two requests race, must one definitely lose?'", options: [
        { label: "Yes, absolutely", note: "Money, identity, inventory", next: "relational" },
        { label: "Mostly per-record", next: "q2" },
        { label: "No — reads are whole blobs", next: "q3" },
      ]},
      { id: "q2", kind: "question", question: "Is the dominant read shape 'one aggregate by id' (read the whole cart, whole profile)?", options: [
        { label: "Yes, whole-aggregate reads/writes", next: "document" },
        { label: "Mixed: joins + aggregates", next: "relational" },
        { label: "Key lookup only, huge scale", next: "kv" },
      ]},
      { id: "q3", kind: "question", question: "What dominates the workload?", options: [
        { label: "Exact-key lookups at massive scale", note: "Sessions, carts by id, feature flags", next: "kv" },
        { label: "Text search / relevance ranking", next: "search" },
        { label: "Time-stamped events and metrics", next: "tsdb" },
        { label: "Relationship traversal (friends-of-friends)", next: "graph" },
      ]},
      { id: "relational", kind: "leaf", tone: "good", verdict: "Relational (Postgres / MySQL)", reasons: [
        "Cross-row invariants need transactions — this is the relational home turf.",
        "Joins, constraints and migrations are mature; hiring and tooling are easy.",
        "Start here; add specialized stores later when a real workload demands it.",
      ], cautions: ["Very high single-node write throughput eventually needs sharding or a different model."] },
      { id: "document", kind: "leaf", tone: "good", verdict: "Document store (MongoDB / Couchbase)", reasons: [
        "Whole-aggregate access avoids expensive joins and N+1s.",
        "Schema flexibility fits evolving aggregates and nested content.",
      ], cautions: ["Cross-aggregate invariants and multi-document transactions are weaker — keep invariants in one document or move them up a layer."] },
      { id: "kv", kind: "leaf", tone: "neutral", verdict: "Key-value store (Redis / DynamoDB / Cassandra)", reasons: [
        "Predictable O(1) lookups at very high throughput and scale.",
        "TTL and simple access patterns suit sessions, flags, rate counters.",
      ], cautions: ["No rich queries: design partitions and access patterns first, or you will fight it forever."] },
      { id: "search", kind: "leaf", tone: "neutral", verdict: "Search engine (Elasticsearch / OpenSearch)", reasons: [
        "Inverted indexes deliver relevance, facets and fuzzy matching relational stores cannot.",
      ], cautions: ["Treat it as a derived index fed by your source of truth (CDC/ETL), not as the primary store."] },
      { id: "tsdb", kind: "leaf", tone: "neutral", verdict: "Time-series database (Prometheus / InfluxDB / Timescale)", reasons: [
        "Compression, retention policies and downsampling for time-stamped volume.",
      ], cautions: ["Rarely the primary store — metrics and events usually flow from the systems of record."] },
      { id: "graph", kind: "leaf", tone: "neutral", verdict: "Graph store (Neo4j / Neptune)", reasons: [
        "Multi-hop traversals (social, fraud rings, recommendations) beat recursive SQL by an order of magnitude.",
      ], cautions: ["Justify with a real traversal pattern; graph is the most over-adopted store on the list."] },
    ],
  },
  {
    id: "microservices",
    title: "Do you actually need microservices?",
    kicker: "Decision guide 02",
    intro: "The honest questionnaire. Microservices are an organizational and operational trade — answer with your real constraints, not your aspirations.",
    root: "m1",
    entries: [
      { id: "m1", kind: "question", question: "How many engineers actively deploy to this system?", options: [
        { label: "Fewer than ~20", note: "One or a few teams", next: "modular-monolith" },
        { label: "20–100", next: "m2" },
        { label: "100+ across independent products", next: "m3" },
      ]},
      { id: "m2", kind: "question", question: "Do different modules need INDEPENDENT release cadence (multiple deploys per day, blocked by each other)?", options: [
        { label: "No — we release together fine", next: "modular-monolith" },
        { label: "Yes, cadence conflicts are real", next: "m3" },
      ]},
      { id: "m3", kind: "question", question: "Do you have (or can you fund) platform engineering: pipelines, observability, on-call per service, contract tests?", options: [
        { label: "Yes — dedicated platform capacity", next: "microservices" },
        { label: "No — engineers would absorb it part-time", next: "modular-monolith" },
      ]},
      { id: "modular-monolith", kind: "leaf", tone: "good", verdict: "Modular monolith first", reasons: [
        "Deployment, transactions and debugging stay simple; boundaries still enforce structure.",
        "Extraction later is cheap IF the module boundaries are real — lint them.",
        "Most systems below ~100 engineers ship faster this way.",
      ], cautions: ["Discipline required: one shared database and casual imports turn it into a big ball of mud."] },
      { id: "microservices", kind: "leaf", tone: "caution", verdict: "Microservices — with the tax paid up front", reasons: [
        "Independent scaling, ownership and deployment for large, mature orgs.",
        "Team-level autonomy genuinely speeds delivery at scale.",
      ], cautions: [
        "Data consistency becomes sagas and eventual consistency — design those flows deliberately.",
        "Observability and contract testing are prerequisites, not upgrades.",
        "Start by extracting the ONE module with real scaling or cadence pressure — strangler style.",
      ] },
    ],
  },
  {
    id: "consistency",
    title: "Which consistency model?",
    kicker: "Decision guide 03",
    intro: "Match the consistency guarantee to the invariant — strong where money lives, eventual where counts live, sessions where humans live.",
    root: "c1",
    entries: [
      { id: "c1", kind: "question", question: "Would a stale read cause financial loss, legal harm or a broken invariant?", options: [
        { label: "Yes (balances, stock levels, permissions)", next: "strong" },
        { label: "No — it's a feed, count or ranking", next: "c2" },
      ]},
      { id: "c2", kind: "question", question: "Must a user see their OWN actions immediately (post a comment, change a setting)?", options: [
        { label: "Yes — but global freshness is flexible", next: "session" },
        { label: "Fully tolerant of any lag", next: "eventual" },
      ]},
      { id: "strong", kind: "leaf", tone: "good", verdict: "Strong / linearizable on the hot path", reasons: [
        "Invariants need a single source of truth: enforce them where the write happens.",
        "Bound the blast radius: keep the strongly consistent set small (one aggregate), relax everything else.",
      ], cautions: ["Cost: latency and reduced availability during partitions. Do not spread it across every read."] },
      { id: "session", kind: "leaf", tone: "good", verdict: "Eventual consistency + session guarantees", reasons: [
        "Read-your-writes and monotonic reads keep each user's experience sane.",
        "Replicas and caches still serve the bulk traffic at scale.",
      ], cautions: ["Implement the session routing deliberately (sticky reads to primary, or LSN/version checks)."] },
      { id: "eventual", kind: "leaf", tone: "neutral", verdict: "Eventual consistency, honestly labeled", reasons: [
        "Cheapest to scale for counters, likes, view counts, recommendations.",
        "CRDTs or server-side aggregation merge concurrent updates safely.",
      ], cautions: ["Say it in the UI where it matters (e.g. 'view counts may be delayed') — users forgive eventual, not wrong."] },
    ],
  },
  {
    id: "caching-strategy",
    title: "Where and how to cache?",
    kicker: "Decision guide 04",
    intro: "Caching is a correctness decision wearing a performance costume. Answer in order; the guide converges on a cache placement and its invalidation story.",
    root: "cch1",
    entries: [
      { id: "cch1", kind: "question", question: "How stale may a served value be before it causes real harm (wrong price, wrong permission, broken invariant)?", hint: "The staleness budget decides everything downstream.", options: [
        { label: "Zero — must be the latest committed value", next: "nocache" },
        { label: "Seconds to minutes", next: "cch2" },
        { label: "Minutes to hours, honestly labeled", next: "cdn" },
      ]},
      { id: "nocache", kind: "leaf", tone: "caution", verdict: "No cache on this data — read the source of truth", reasons: [
        "Freshness is a correctness requirement: cache layers would hide violations until they become incidents.",
        "Buy speed elsewhere: indexes, materialized aggregates computed transactionally, smaller payloads.",
      ], cautions: ["Do not confuse 'no cache' with 'no optimization' — the read path still deserves an index review."] },
      { id: "cch2", kind: "question", question: "Is the data keyed by user/tenant, or shared across everyone?", options: [
        { label: "Shared (product catalog, config, reference data)", next: "shared-cache" },
        { label: "Per-user/tenant (profiles, dashboards)", next: "cch3" },
      ]},
      { id: "cch3", kind: "question", question: "Must a user see their own writes immediately (read-your-owns)?", options: [
        { label: "Yes", next: "rys" },
        { label: "No — eventual is fine", next: "per-user-ttl" },
      ]},
      { id: "rys", kind: "leaf", tone: "good", verdict: "Short-TTL cache + read-your-owns routing", reasons: [
        "Cache reads are cheap; route the user's own recent writes to the primary (or version-check) for the freshness window.",
        "Invalidation on write + short TTL bounds staleness without a distributed coherence project.",
      ], cautions: ["Two mechanisms (routing + TTL) must agree on the same freshness window — document it."] },
      { id: "per-user-ttl", kind: "leaf", tone: "good", verdict: "Per-user/tenant cache with TTL + write invalidation", reasons: [
        "Tenant-keyed entries keep isolation; TTL bounds staleness mechanically.",
        "Watch the hot-tenant problem: cap entries per tenant, single-flight on misses.",
      ], cautions: ["Cache does not own truth: a cache miss must always be servable by the origin under load — budget origin capacity for misses."] },
      { id: "shared-cache", kind: "leaf", tone: "good", verdict: "Shared cache (Redis/CDN) with explicit invalidation", reasons: [
        "High hit ratios on shared data; serve from edge where possible (CDN for public, app cache for private).",
        "Invalidate on the write path (event/outbox) — never wait for TTL alone on important data.",
      ], cautions: ["Stampede protection (single-flight, soft TTL) before launch day, not after."] },
      { id: "cdn", kind: "leaf", tone: "neutral", verdict: "CDN/edge cache with labeled freshness", reasons: [
        "Longest-TTL data (docs, media, public pages) belongs at the edge; stale-while-revalidate hides most misses.",
        "Label freshness in the UI where it matters — users forgive 'updated 5 min ago', not wrong data.",
      ], cautions: ["Purge is part of the design: know exactly how to evict a wrong cached object in under a minute."] },
    ],
  },
  {
    id: "messaging-choice",
    title: "Queue, stream, or synchronous call?",
    kicker: "Decision guide 05",
    intro: "The interaction model is the architecture. Answer in order; the guide converges on a topology with delivery semantics spelled out.",
    root: "mch1",
    entries: [
      { id: "mch1", kind: "question", question: "Does the caller need an answer to continue (price, authorization, reservation)?", options: [
        { label: "Yes — the result blocks the user outcome", next: "sync" },
        { label: "No — the caller just reports a fact or delegates work", next: "mch2" },
      ]},
      { id: "sync", kind: "leaf", tone: "good", verdict: "Synchronous API (with timeouts, breakers, idempotency)", reasons: [
        "Blocking outcomes deserve blocking calls — queues here only add latency and confusion.",
        "Harden the call: deadline per hop, circuit breaker, idempotency key for the retriable ones.",
      ], cautions: ["Two synchronous hops deep is fine; beyond that, draw the chain and cut it (cache, parallelize, or event-ify)."] },
      { id: "mch2", kind: "question", question: "Do consumers need to REPLAY history (rebuild projections, audit, new consumers joining late)?", options: [
        { label: "Yes — the log is the asset", next: "stream" },
        { label: "No — each message is consumed once", next: "mch3" },
      ]},
      { id: "stream", kind: "leaf", tone: "good", verdict: "Partitioned stream (log) keyed by entity", reasons: [
        "Ordering per key (same entity → same partition), retention, replay and late-joining consumers.",
        "Events are facts named in past tense; consumers stay idempotent and dedupe by event id.",
      ], cautions: ["Hot keys need mitigation (salting, caching); partition count is a scaling decision made upfront."] },
      { id: "mch3", kind: "question", question: "How many consumers should receive each message?", options: [
        { label: "Exactly one — work distribution", next: "queue" },
        { label: "Every interested party (fan-out)", next: "pubsub" },
      ]},
      { id: "queue", kind: "leaf", tone: "good", verdict: "Queue with competing consumers", reasons: [
        "Scale workers horizontally; each message processed once by any worker.",
        "Bound the queue, shed load with 429 + Retry-After, dead-letter the poison.",
      ], cautions: ["No ordering per key and no replay — if you need either, you wanted a stream."] },
      { id: "pubsub", kind: "leaf", tone: "good", verdict: "Publish/subscribe topic(s) per fact family", reasons: [
        "Producers stay decoupled from consumers; subscribers come and go by business need.",
        "Each subscriber owns its retry, DLQ and idempotency policy.",
      ], cautions: ["Fan-out multiplies every message by every subscriber — cost and blast radius grow with the subscriber count."] },
    ],
  },
  {
    id: "tenancy-model",
    title: "Which multi-tenancy model?",
    kicker: "Decision guide 06",
    intro: "Tenancy sets your noisy-neighbor exposure, restore story and unit economics. Answer in order; the guide converges on a model with its migration path.",
    root: "ten1",
    entries: [
      { id: "ten1", kind: "question", question: "Do any tenants have contractual or regulatory isolation demands (dedicated infra, residency, per-tenant encryption)?", options: [
        { label: "Yes — some do", next: "ten2" },
        { label: "No — all tenants are alike", next: "ten3" },
      ]},
      { id: "ten2", kind: "question", question: "How many tenants actually need the isolation — a handful of whales, or a whole segment?", options: [
        { label: "A few whales (≤ ~5%)", next: "tiered" },
        { label: "A whole segment (whole industries)", next: "cell" },
      ]},
      { id: "tiered", kind: "leaf", tone: "good", verdict: "Tiered: pooled default + dedicated stacks for whales", reasons: [
        "Keep the pooled system as the product; run whale tenants on their own cells/stacks from the same artifacts.",
        "Placement is data (a directory), not code — the pooled product stays the engineering default.",
      ], cautions: ["Two topologies mean two upgrade paths: automation (one-command cell rollout) is the price of admission."] },
      { id: "cell", kind: "leaf", tone: "neutral", verdict: "Cell-based: the segment runs in dedicated cells", reasons: [
        "When isolation is the product (compliance-driven markets), cells give blast-radius and residency per group.",
        "Cross-cell features (global search, billing) become explicitly designed services.",
      ], cautions: ["Cells multiply pipelines — only viable with heavy automation; count the cost before promising it."] },
      { id: "ten3", kind: "question", question: "Is tenant load predictable, or can one tenant realistically generate 10× the traffic of the rest?", options: [
        { label: "Predictable, similar load", next: "pooled" },
        { label: "Wildly skewed (consumer-ish, viral, whale-of-the-week)", next: "ten4" },
      ]},
      { id: "pooled", kind: "leaf", tone: "good", verdict: "Pooled: shared tables, tenant_id scoping, RLS enforced", reasons: [
        "Maximum density, simplest ops, one schema to evolve — the default that is right for most B2B SaaS.",
        "Defense in depth: data-layer RLS means a missing WHERE clause cannot leak across tenants.",
      ], cautions: ["Prove per-tenant export/delete and restore early — the regulator question arrives before you expect it."] },
      { id: "ten4", kind: "question", question: "Is the skew better handled by resource controls than by physical separation?", options: [
        { label: "Yes — limits and quotas are enough", next: "pooled-plus" },
        { label: "No — a hot tenant must not touch shared capacity", next: "tiered" },
      ]},
      { id: "pooled-plus", kind: "leaf", tone: "good", verdict: "Pooled + per-tenant rate limits, quotas and worker shares", reasons: [
        "Noise control lives in admission: per-tenant rate limits, connection caps, queue priority classes.",
        "Cheapest model that survives a whale week; upgrade to tiered only if a tenant outgrows the controls.",
      ], cautions: ["Monitor per-tenant resource share as an SLO — silent starvation is how neighbors discover your limits."] },
    ],
  },
  {
    id: "agent-autonomy",
    title: "How autonomous should this agent be?",
    kicker: "Decision guide 07 — Age of AI",
    intro: "Authority must scale with reversibility. Walk the questions in order; the guide lands on a rung of the autonomy ladder with the controls it demands — the answer belongs in the ADR before any prompt is written.",
    root: "a1",
    entries: [
      { id: "a1", kind: "question", question: "Does the agent's output ever trigger an effect outside its own answer (a write, a send, a deploy, a payment)?", hint: "If a human must copy-paste its output to make it real, that is not an effect.", options: [
        { label: "No — it only drafts/suggests", next: "l0" },
        { label: "Yes, it acts on systems", next: "a2" },
      ]},
      { id: "a2", kind: "question", question: "Are the actions it must take reversible (re-send a notification, toggle a cache) or consequential (payments, deletes, schema, public comms)?", options: [
        { label: "Reversible and routine", next: "a3" },
        { label: "Some are consequential/irreversible", next: "a4" },
        { label: "Mostly consequential", next: "l2" },
      ]},
      { id: "a3", kind: "question", question: "Can the policy limits (rate, scope, spend) be stated as typed rules before launch?", options: [
        { label: "Yes, cleanly", next: "l3" },
        { label: "The limits are fuzzy — judgment calls", next: "l2" },
      ]},
      { id: "a4", kind: "question", question: "Can a named human reviewer realistically sit in the loop at the action's frequency?", options: [
        { label: "Yes — volume is low enough", next: "l2" },
        { label: "Volume is too high for per-action approval", next: "a5" },
      ]},
      { id: "a5", kind: "question", question: "Can the consequential class be split out and delegated to a deterministic pipeline while the agent handles the rest?", options: [
        { label: "Yes, we can carve the risky class out", next: "l3" },
        { label: "No — the risky class IS the task", next: "l2" },
      ]},
      { id: "l0", kind: "leaf", tone: "good", verdict: "L0/L1 — draft-only or read-only assist", reasons: [
        "No tools beyond scoped read-only retrieval with citations; a human owns every effect.",
        "Cheapest to run, cheapest to audit; the injection surface stays bounded.",
      ], cautions: ["Label outputs as drafts; classify and retain prompt logs like any data store."] },
      { id: "l2", kind: "leaf", tone: "caution", verdict: "L2 — bounded writes with a named approver", reasons: [
        "Typed least-privilege tools; consequential actions queue with full proposal context.",
        "Append-only ledger of proposals, verdicts and approvals from day one.",
      ], cautions: ["If approval becomes a rubber stamp, you have L3's risk with none of L3's policy rigor — re-run this tree."] },
      { id: "l3", kind: "leaf", tone: "caution", verdict: "L3 — delegated execution inside hard policy limits", reasons: [
        "The policy engine is the real authority; exceptions escalate to humans.",
        "Spend/step/rate budgets bound the loop; automatic rollback and drift alarms stand behind it.",
      ], cautions: ["Audit policy limits like firewall rules; rehearse the kill switch quarterly."] },
      { id: "l45", kind: "leaf", tone: "neutral", verdict: "L4/L5 — multi-agent or self-modifying territory", reasons: [
        "Only when measurement demands it: orchestrator budgets (steps, spend, time), per-agent scopes and sandboxes, cross-agent trace replay, a global kill switch.",
        "L5 (agents changing agents/tools/prompts) additionally needs review, evals, provenance and signed artifacts — supply-chain gates.",
      ], cautions: ["Every rung up must buy its risk down with named controls, or it is negligence on a timer. Start at L4 only with L3 operating cleanly for a quarter."] },
    ],
  },
  {
    id: "model-strategy",
    title: "Which model strategy?",
    kicker: "Decision guide 08 — Age of AI",
    intro: "API, self-hosted, or hybrid — and where retrieval, fine-tuning and the gateway seam fit. The strategy is priced in ops burden, data gravity and vendor drift, not in demo quality.",
    root: "m1",
    entries: [
      { id: "m1", kind: "question", question: "Is the knowledge the feature needs changing weekly (policy docs, tickets, inventory) or stable (tone, format, classification)?", options: [
        { label: "Changing — it's living knowledge", next: "rag" },
        { label: "Stable — style/structure suffices", next: "m2" },
      ]},
      { id: "rag", kind: "question", question: "Can the corpus be indexed with entitlement filtering before ranking?", options: [
        { label: "Yes — sources are structured and owners exist", next: "rag-ok" },
        { label: "Sources are messy/adversarial (web, emails)", next: "rag-guard" },
      ]},
      { id: "rag-ok", kind: "leaf", tone: "good", verdict: "RAG over an entitlement-scoped, versioned index", reasons: [
        "Freshness lives in the index, answers cite sources, and the corpus is auditable data with owners.",
        "Fine-tuning fits tone/format — not living knowledge.",
      ], cautions: ["Gate embedding and chunk changes on retrieval metrics; the ACL shapes the candidate set before ranking (OWASP LLM08)."] },
      { id: "rag-guard", kind: "leaf", tone: "caution", verdict: "RAG with an adversarial-input shell", reasons: [
        "Instruction/data separation in the context assembler; injection-filtered ingestion; quarantined sources until verified.",
        "Treat the index as a data store: provenance, drift monitoring, re-eval on corpus change (OWASP LLM04).",
      ], cautions: ["Assume retrieved content is attacker-controlled until proven otherwise — the SOC-copilot pattern."] },
      { id: "m2", kind: "question", question: "Is the data so sensitive that it must never leave your perimeter (regulated, classified, contractual)?", options: [
        { label: "Yes — hard perimeter requirement", next: "host" },
        { label: "No — approved providers are acceptable", next: "api" },
      ]},
      { id: "host", kind: "leaf", tone: "caution", verdict: "Self-hosted or private-deployment model behind the same gateway seam", reasons: [
        "Data gravity decided the architecture; the gateway still routes, meters and caches.",
        "Budget for ops: capacity planning on accelerators, version upgrades as migrations, eval gates on every swap.",
      ], cautions: ["Self-hosting buys control, not quality — run the same golden-set gates or the private model drifts unseen."] },
      { id: "api", kind: "question", question: "Do you need escape velocity from one vendor (pricing, deprecation, capability races)?", options: [
        { label: "Yes — the business must survive provider changes", next: "hybrid" },
        { label: "One provider is fine for now", next: "api-only" },
      ]},
      { id: "hybrid", kind: "leaf", tone: "good", verdict: "Multi-provider behind an AI gateway (model-agnostic by construction)", reasons: [
        "Routing by cost/capability, semantic caching, metering, failover with circuit breakers — policy once, features unchanged.",
        "Version pinning per feature; upgrades are gated migrations, not surprises.",
      ], cautions: ["Test failover quarterly like a restore drill; alarms on silent upstream model updates."] },
      { id: "api-only", kind: "leaf", tone: "good", verdict: "Single provider via API, with a priced exit", reasons: [
        "Fastest to ship; fine while volumes are small and lock-in is priced, not taboo.",
        "Keep the internal contract narrow so the gateway seam can be added when scale demands it.",
      ], cautions: ["Write the exit estimate in the ADR (migration cost × likelihood) and revisit when the feature's unit cost becomes material."] },
    ],
  },
  // ---- v4.0 Field Ops decision guides ----
  {
    id: "deploy-strategy",
    title: "Which deployment strategy?",
    kicker: "Decision guide 09",
    intro: "The blast radius of a bad build is a design choice. Answer the questions in order; the guide converges on a rollout shape with reasons and cautions.",
    root: "dq1",
    entries: [
      { id: "dq1", kind: "question", question: "Is the change reversible without data loss (pure code/config, expand-contract schema)?", hint: "Data migrations gate differently than binaries.", options: [
        { label: "Fully reversible", next: "dq2" },
        { label: "Touches data destructively", note: "Column drops, backfills, re-shards", next: "migration-first" },
      ]},
      { id: "dq2", kind: "question", question: "Do you have trustworthy per-version metrics (errors, p99 per build)?", options: [
        { label: "Yes, signal is real", next: "dq3" },
        { label: "Not yet", next: "flagged-first" },
      ]},
      { id: "dq3", kind: "question", question: "What does the fleet and traffic look like?", options: [
        { label: "Enough traffic for 5% to mean something", next: "canary" },
        { label: "Small fleet / low traffic", note: "Canary slices are statistically noise", next: "bluegreen" },
        { label: "Cost ceiling is hard", next: "rolling" },
      ]},
      { id: "canary", kind: "leaf", tone: "good", verdict: "Canary with automatic SLO gates (5% → 25% → 100%)", reasons: [
        "Smallest realistic blast radius; a bad build is a 5% experiment.",
        "Promotion is mechanical — the gate compares candidate vs. stable.",
      ], cautions: ["Needs honest sample sizes and per-version telemetry; keep rollback one flip."] },
      { id: "bluegreen", kind: "leaf", tone: "good", verdict: "Blue/green with a rehearsed flip", reasons: [
        "Instant rollback on small fleets; validation happens before the switch with synthetic + shadow checks.",
        "No mixed-version operation to support.",
      ], cautions: ["Doubles capacity cost; shared databases and caches are NOT protected — schema still needs expand/contract."] },
      { id: "rolling", kind: "leaf", tone: "neutral", verdict: "Rolling batches per datacenter", reasons: [
        "Balanced default for stateless fleets without canary telemetry.",
        "No double capacity; mixed-version support for the window is the only price.",
      ], cautions: ["Blast radius is a batch — keep batches small and verify between them."] },
      { id: "flagged-first", kind: "leaf", tone: "caution", verdict: "Ship dark behind a flag first; build the signals, then graduate to canaries", reasons: [
        "Flags decouple deploy from release and give a 1-minute rollback today.",
        "Building per-version metrics is prerequisite infrastructure for progressive delivery anyway.",
      ], cautions: ["Flags without sunset dates become the next antipattern — register every flag with an owner and expiry."] },
      { id: "migration-first", kind: "leaf", tone: "caution", verdict: "Migration gates before any deploy strategy matters", reasons: [
        "Destructive data changes need expand → migrate → contract so every version runs on every intermediate state.",
        "Backfills run behind a router with reconciliation, not in the deploy.",
      ], cautions: ["The deploy strategy still applies to the code; the data plan is a separate, written, gated sequence."] },
    ],
  },
  {
    id: "slo-target-setter",
    title: "Set the SLO target",
    kicker: "Decision guide 10",
    intro: "Reliability targets are money and speed decisions, not bravado. Walk the questions; the guide lands on a target tier with a budget policy.",
    root: "sq1",
    entries: [
      { id: "sq1", kind: "question", question: "What does an outage cost the user?", options: [
        { label: "Money moves or safety depends on it", note: "checkout, identity, medical", next: "sq2" },
        { label: "Annoyance, workaround exists", next: "sq3" },
        { label: "Internal tooling only", next: "internal-tier" },
      ]},
      { id: "sq2", kind: "question", question: "Is the journey synchronous (user waits) or event-driven (user tolerates minutes)?", options: [
        { label: "Synchronous and money-adjacent", next: "four-nines-ish" },
        { label: "Synchronous but tolerant", next: "three-nines" },
        { label: "Async pipelines", next: "freshness-slo" },
      ]},
      { id: "sq3", kind: "question", question: "Is the product pre-launch or paying users?", options: [
        { label: "Paying users", next: "three-nines" },
        { label: "Pre-launch beta", note: "Be honest about the label", next: "dev-tier" },
      ]},
      { id: "four-nines-ish", kind: "leaf", tone: "good", verdict: "99.95–99.99% with p99 budget and a hard launch freeze at 0% budget", reasons: [
        "The tier where reliability is the feature: budget is small, so canaries and burn alerts earn their keep.",
        "Comms cadence and on-call maturity are prerequisites — at this tier, MTTD minutes are money.",
      ], cautions: ["Every nine costs headroom and shipping speed; never promise it without the alerting to hold it."] },
      { id: "three-nines", kind: "leaf", tone: "good", verdict: "99.9% (≈40 minutes/month) with a written budget policy", reasons: [
        "The workhorse tier: enough budget to ship features, tight enough to force real monitoring.",
        "Error-budget freeze triggers exec review at 25% remaining.",
      ], cautions: ["Review quarterly against real usage; the tier is a decision, not a default."] },
      { id: "freshness-slo", kind: "leaf", tone: "good", verdict: "Freshness SLO (data age ≤ threshold) over availability", reasons: [
        "Users experience staleness, not uptime, in pipelines; alert on data age at the consumer.",
        "Availability follows from the pipeline's own SLO plus replay capability.",
      ], cautions: ["Backfill/replay is the recovery story — rehearse it like a restore drill."] },
      { id: "internal-tier", kind: "leaf", tone: "neutral", verdict: "99.0% and a ticket queue", reasons: [
        "Internal tools earn targets too, but paging humans for them is usually wrong.",
        "A modest target keeps honest dashboards without toil inflation.",
      ], cautions: ["When an internal tool gates a user journey (deploy pipeline!), graduate it — it is production."] },
      { id: "dev-tier", kind: "leaf", tone: "caution", verdict: "Instrument now, target on first paying user", reasons: [
        "Build the SLI plumbing in the beta — targets without traffic are guesses.",
        "The day someone pays, the target ships with them.",
      ], cautions: ["'Beta' stops being an excuse the moment real users depend on it — that is op-principle #1."] },
    ],
  },
  {
    id: "migration-approach",
    title: "How should this migration run?",
    kicker: "Decision guide 11",
    intro: "Store moves, service extractions, platform exits — the approach follows from coupling, traffic control and the reversibility you can buy.",
    root: "mq1",
    entries: [
      { id: "mq1", kind: "question", question: "Can you control traffic per capability (gateway, proxy, mesh)?", options: [
        { label: "Yes", next: "mq2" },
        { label: "No — calls are scattered in code", note: "The routing layer is the strangler's throttle", next: "build-router" },
      ]},
      { id: "mq2", kind: "question", question: "Must both systems serve writes simultaneously for any period?", options: [
        { label: "No — cutover per capability is possible", next: "strangler-steps" },
        { label: "Yes (two sources of truth temporarily)", next: "mq3" },
      ]},
      { id: "mq3", kind: "question", question: "Which sync mechanism do you have?", options: [
        { label: "CDC from the source log, with reconciliation", next: "cdc-strangler" },
        { label: "Nothing yet / dual-write planned", note: "Dual-write is the hazard pattern", next: "cdc-first" },
      ]},
      { id: "strangler-steps", kind: "leaf", tone: "good", verdict: "Strangler in steps: shadow → 5% → 25% → 100% through written gates", reasons: [
        "Each step soaks and gates; worst case is 'hold here', never 'point of no return'.",
        "Reads lead, writes gate — rollback stays open until the last gate.",
      ], cautions: ["Gates need dates and owners; a gate list without dates is decoration."] },
      { id: "cdc-strangler", kind: "leaf", tone: "good", verdict: "CDC-fed strangler with reconciliation", reasons: [
        "The observable, replayable sync that makes dual-running safe; drift is found by jobs, not by customers.",
        "Lag SLO is a gate input for every increment.",
      ], cautions: ["The CDC pipeline is production infrastructure: monitor it, alert on lag, rehearse replays."] },
      { id: "cdc-first", kind: "leaf", tone: "caution", verdict: "Build CDC first; never start the migration on dual-writes", reasons: [
        "Dual-write under partial failure is silent corruption — the cost arrives after the migration 'completes'.",
        "One source of truth per field; the log is the only honest bridge.",
      ], cautions: ["If the deadline forces dual-write anyway, write the reconciliation job first and run it daily from day one."] },
      { id: "build-router", kind: "leaf", tone: "caution", verdict: "Stand up the routing layer before any data work", reasons: [
        "Without per-request control you cannot shadow, split or roll back — every other technique depends on it.",
        "Route per capability, never per call site; exceptions become the architecture.",
      ], cautions: ["This is refactor work: budget it honestly, and let the router serve 100% legacy traffic first."] },
    ],
  },
  {
    id: "oncall-design",
    title: "Design the on-call rotation",
    kicker: "Decision guide 12",
    intro: "The rotation is architecture made visible. Size the escalation, the alerts and the human cost deliberately.",
    root: "oq1",
    entries: [
      { id: "oq1", kind: "question", question: "How many pages per engineer per week does the service currently cause?", options: [
        { label: "≤ 2, all actionable", next: "oq2" },
        { label: "More — noise or sprawl", note: "Fix alerts before staffing them", next: "alert-reform" },
      ]},
      { id: "oq2", kind: "question", question: "Is a genuine SEV-1 likely outside business hours (money, safety, global users)?", options: [
        { label: "Yes", next: "oq3" },
        { label: "No — impact is business-hours-bounded", next: "office-hours" },
      ]},
      { id: "oq3", kind: "question", question: "Can one team hold the knowledge, or does it span services?", options: [
        { label: "One team owns the journey", next: "single-primary" },
        { label: "Several services and teams", next: "journey-primary" },
      ]},
      { id: "single-primary", kind: "leaf", tone: "good", verdict: "Primary + secondary, 1-week rotations, symptom alerts, recovery days", reasons: [
        "The classic shape: primary pages, secondary informed; escalation is a 5-minute timer.",
        "Written handovers transfer context, not war stories.",
      ], cautions: ["Recovery days after overnight SEV-1s are policy, not favors; track pages-per-engineer monthly."] },
      { id: "journey-primary", kind: "leaf", tone: "caution", verdict: "Journey-level primary with a service-expert follow-the-sun tier", reasons: [
        "The user journey pages once; the right service expert is consulted, never self-tasking.",
        "Escalation runs through the IC, not parallel Slack pings.",
      ], cautions: ["This tier only works with runbook-per-page — otherwise the expert tier becomes a human router."] },
      { id: "office-hours", kind: "leaf", tone: "neutral", verdict: "Business-hours on-call with an explicit risk acceptance", reasons: [
        "Paging humans 24/7 for daytime-impact systems buys burnout, not uptime.",
        "Write the risk acceptance down (what fails at 3am waits until 9) — that honesty is the policy.",
      ], cautions: ["Revisit when the product grows real global or money traffic — the answer changes."] },
      { id: "alert-reform", kind: "leaf", tone: "caution", verdict: "Alert reform before rotation reform", reasons: [
        "Staffing noise multiplies cost and burnout; symptom-based SLO alerts cut pages 10× without cutting coverage.",
        "Delete alerts with no runnable action; demote cause alerts to tickets.",
      ], cautions: ["Track pages-per-engineer weekly after the reform; the trend is the proof."] },
    ],
  },
];
