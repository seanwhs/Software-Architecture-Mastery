/** Printable cheat sheets — dense, structured quick references for the /cheatsheets route. */

export type SheetBlock =
  | { kind: "list"; heading: string; items: string[] }
  | { kind: "table"; heading: string; head: string[]; rows: string[][] };

export interface CheatSheet {
  id: string;
  title: string;
  kicker: string;
  blocks: SheetBlock[];
}

export const CHEAT_SHEETS: CheatSheet[] = [
  {
    id: "solid",
    title: "SOLID, fast",
    kicker: "Design principles",
    blocks: [
      { kind: "list", heading: "The five, in one line each", items: [
        "SRP — one reason to change per module. Split when two stakeholders want different edits.",
        "OCP — extend by adding code, not by editing stable code. Seams: strategy, plugins, events.",
        "LSP — subtypes honor the contract. If you need instanceof to use it, the contract is broken.",
        "ISP — small, focused interfaces. Clients should never depend on methods they don't call.",
        "DIP — policy depends on abstraction. Domain owns the interface; adapters implement it.",
      ]},
      { kind: "table", heading: "Smell → likely violated principle", head: ["Smell", "Principle", "First move"], rows: [
        ["God class with three reasons to change", "SRP", "Extract by change-reason, not by noun"],
        ["Switch/case adding a type each release", "OCP", "Strategy map keyed by the discriminator"],
        ["Test double throws 'not implemented'", "LSP / ISP", "Split the interface by consumer"],
        ["Client needs 12 methods, uses 3", "ISP", "Interface segregation by role"],
        ["Domain imports the ORM", "DIP", "Port in domain, adapter outside"],
      ]},
      { kind: "list", heading: "Guardrails", items: [
        "Interfaces named after capabilities (Notifier), not implementations (EmailService).",
        "Composition over inheritance — inheritance depth > 2 is a review flag.",
        "SOLID serves change: name the change you are enabling, or stop.",
      ]},
    ],
  },
  {
    id: "patterns",
    title: "GoF patterns, architect's cut",
    kicker: "Design principles",
    blocks: [
      { kind: "table", heading: "Reach for it when…", head: ["Pattern", "Force", "Watch out for"], rows: [
        ["Strategy", "Interchangeable algorithms behind one intent", "Strategy sprawl — parameterize first"],
        ["Adapter", "Existing interface ≠ required interface", "Two adapters deep means redesign"],
        ["Factory Method", "Creation varies by type/context", "Abstract Factory overkill for 2 products"],
        ["Observer / pub-sub", "Producers must not know consumers", "Ordering, dedupe, backpressure"],
        ["Decorator", "Layered behavior on one interface", "Many small wrappers → unreadable stacks"],
        ["Repository", "Persistence behind a collection-like API", "Leaking ORM entities out of it"],
        ["Proxy", "Control access: lazy, remote, cache", "Hidden failure modes (remote proxy)"],
        ["Template Method", "Invariant skeleton, variable steps", "Inheritance rigidity — prefer composition"],
        ["Command", "Queue/undo/log an operation", "Serialization & versioning of commands"],
        ["Null Object", "Absence without nil-checks", "Hiding real bugs as 'nothing happened'"],
      ]},
      { kind: "list", heading: "Rules of engagement", items: [
        "Name the force before naming the pattern — patterns are answers, not goals.",
        "Pattern vocabulary is for design discussion: 'this needs a Strategy' beats a UML lecture.",
        "Two patterns on the same seam usually means one seam is wrong.",
      ]},
    ],
  },
  {
    id: "twelve-factor",
    title: "Twelve-Factor checklist",
    kicker: "Delivery & operations",
    blocks: [
      { kind: "table", heading: "Factor → pass condition", head: ["#", "Factor", "You pass when…"], rows: [
        ["I", "Codebase", "One repo per deployable; many deploys from one codebase"],
        ["II", "Dependencies", "Declared + isolated (lockfiles, no system surprises)"],
        ["III", "Config", "All env-specifics from the environment; zero literals in code"],
        ["IV", "Backing services", "DB/queue/cache attached by URL; swappable without code change"],
        ["V", "Build, release, run", "Distinct stages; release = build + config, immutable"],
        ["VI", "Processes", "Stateless & share-nothing; state in backing services"],
        ["VII", "Port binding", "Self-hosting HTTP; no runtime injection into a webserver"],
        ["VIII", "Concurrency", "Scale by process type (web/worker); no daemon-style state"],
        ["IX", "Disposability", "Fast start, graceful shutdown (SIGTERM), crash-safe"],
        ["X", "Dev/prod parity", "Same backing services via containers everywhere"],
        ["XI", "Logs", "Event streams to stdout; the platform aggregates"],
        ["XII", "Admin processes", "One-off tasks run as release-code, not SSH+scripts"],
      ]},
    ],
  },
  {
    id: "resilience",
    title: "Resilience patterns",
    kicker: "Delivery & operations",
    blocks: [
      { kind: "table", heading: "Pattern → use when", head: ["Pattern", "Protects against", "Defaults that work"], rows: [
        ["Timeout", "Hanging dependencies", "p99 × 2, capped; propagate deadlines"],
        ["Retry + backoff + jitter", "Transient faults", "≤3 attempts; exponential + full jitter; budget"],
        ["Circuit breaker", "Dying dependencies", "50% failures over 10 calls ⇒ open 30s, half-open probe"],
        ["Bulkhead", "Noisy neighbors", "Per-dependency pools; cap concurrency"],
        ["Load shedding", "Overload", "429 + Retry-After before queueing work"],
        ["Cache fallback", "Dependency outage", "Serve stale-with-age marker"],
        ["Health checks", "Broken instances", "Liveness = process; readiness = dependencies"],
      ]},
      { kind: "list", heading: "The arithmetic that saves you", items: [
        "Retries multiply: 3 layers × 3 retries = up to 27× load. One retry owner per hop.",
        "A retry budget: cap retries at ~10–20% of normal traffic.",
        "Timeouts should be tighter at the edge than at the dependency (deadline propagation).",
        "Fail fast beats fail slow: a 50ms 503 recovers; a 30s hang cascades.",
      ]},
    ],
  },
  {
    id: "http",
    title: "HTTP for architects",
    kicker: "Reference",
    blocks: [
      { kind: "table", heading: "Status codes that encode intent", head: ["Code", "Meaning", "Use"], rows: [
        ["200/201/204", "OK / Created / No content", "Read / create with Location / delete"],
        ["301/308", "Permanent redirect", "Resource moved; 308 preserves method"],
        ["304", "Not modified", "ETag/If-None-Match cache validation"],
        ["400/422", "Bad request / unprocessable", "Client error; 422 for validation failures"],
        ["401/403", "Unauthenticated / unauthorized", "Who are you vs what may you do"],
        ["404/410", "Missing / gone", "Unknown vs deliberately removed (API sunset)"],
        ["409/412", "Conflict / precondition failed", "Optimistic locking via If-Match"],
        ["429", "Too many requests", "Rate limiting + Retry-After"],
        ["500/503", "Server error / unavailable", "Bug vs overload; 503 should carry Retry-After"],
      ]},
      { kind: "table", heading: "Caching headers", head: ["Header", "Effect"], rows: [
        ["Cache-Control: max-age, s-maxage", "Freshness window (browser, shared CDN)"],
        ["ETag / If-None-Match", "Conditional requests → 304 saves transfer"],
        ["stale-while-revalidate", "Serve stale while refreshing in background"],
        ["Vary", "Cache key includes header (auth, content-negotiation)"],
      ]},
      { kind: "list", heading: "Idempotency & safety", items: [
        "GET/PUT/DELETE are idempotent by contract; POST is not — add idempotency keys.",
        "PUT to a client-chosen URI, POST to a server-chosen one.",
        "Versioning: additive-first; new fields don't break; removing/renaming does.",
      ]},
    ],
  },
  {
    id: "stores",
    title: "Choosing a data store",
    kicker: "Data",
    blocks: [
      { kind: "table", heading: "Shape → store family", head: ["Access pattern", "Store family", "Examples"], rows: [
        ["Invariants, joins, transactions", "Relational", "Postgres, MySQL"],
        ["Whole-aggregate reads/writes", "Document", "MongoDB, Couchbase"],
        ["Key lookup at extreme scale", "Key-value", "Redis, DynamoDB, Cassandra"],
        ["Full-text / relevance ranking", "Search", "Elasticsearch, OpenSearch"],
        ["Time-series, metrics", "TSDB", "Prometheus, InfluxDB"],
        ["Relationship traversal", "Graph", "Neo4j, Neptune"],
        ["Append-only streams, replay", "Log", "Kafka, Pulsar"],
        ["Object/blob storage", "Object store", "S3, GCS"],
      ]},
      { kind: "list", heading: "Before adding a store, ask", items: [
        "Which invariant forces this choice? (Most 'we need X store' claims are actually indexing problems.)",
        "Who runs backups, upgrades, security reviews for it?",
        "How does data flow between stores? (CDC/ETL — never dual writes.)",
        "What is the consistency contract per store, in writing?",
      ]},
    ],
  },
  {
    id: "cap",
    title: "CAP, PACELC & consistency in practice",
    kicker: "Distributed systems",
    blocks: [
      { kind: "list", heading: "The models, operationalized", items: [
        "Linearizable: reads see the latest completed write. Cost: latency, availability under partition. Use for: locks, balances.",
        "Bounded staleness: reads are at most T seconds old. Use for: feeds, prices.",
        "Eventual: replicas converge eventually. Use for: counters, favorites, social graphs.",
        "Session guarantees: read-your-writes + monotonic reads keep ONE user sane even in eventually consistent stores.",
      ]},
      { kind: "table", heading: "Failure → likely behavior", head: ["Symptom", "Model", "Mitigation"], rows: [
        ["User doesn't see their own post", "Eventual + no RYW", "Route session reads to primary"],
        ["Counter shows different values", "Eventual by design", "CRDTs or server-side aggregation"],
        ["Write accepted, read shows old", "Replica lag", "Version vector / LSN check before read"],
        ["Split brain, two primaries", "Partition + no quorum", "Quorum writes, fencing tokens"],
      ]},
    ],
  },
  {
    id: "latency",
    title: "Latency numbers & queueing",
    kicker: "Reference",
    blocks: [
      { kind: "table", heading: "Orders of magnitude (2020s hardware)", head: ["Operation", "Typical time", "Scaled to 1s"], rows: [
        ["L1 cache reference", "1 ns", "1 s"],
        ["Main memory reference", "100 ns", "100 s"],
        ["SSD random read", "100 µs", "28 hours"],
        ["Same-region network RTT", "1 ms", "12 days"],
        ["Cross-continent RTT", "150 ms", "5 years"],
      ]},
      { kind: "list", heading: "Queueing in one breath", items: [
        "Little's Law: L = λ × W — concurrency = arrival rate × latency.",
        "Utilization ρ = λ / (c × service rate). Past ρ ≈ 0.7–0.8, queues explode non-linearly.",
        "p99 ≠ average: tail latency is where outages live; measure histograms, not means.",
        "Coordinated omission makes load tests lie: measure from the intended send time.",
      ]},
    ],
  },
  {
    id: "adr-review",
    title: "ADR & review templates",
    kicker: "Governance",
    blocks: [
      { kind: "list", heading: "ADR, one page forever", items: [
        "# N — Title (imperative: 'Adopt transactional outbox').",
        "Status: proposed | accepted | superseded by N.",
        "Context: the forces and constraints — what makes this decision hard.",
        "Options: ≥2, with the trade-offs that actually mattered.",
        "Decision: what we chose, stated so a newcomer can act on it.",
        "Consequences: what becomes easier, what becomes harder, what we now must do.",
      ]},
      { kind: "list", heading: "Architecture review, 30 minutes", items: [
        "Quality attributes first: which SLO/scenario is at risk in this change?",
        "Boundaries: does this add a dependency across a module or context line?",
        "Failure: what happens when each new dependency is slow or down?",
        "Data: schema, retention, PII, migration path — before the code ships.",
        "Decision record: if this changes structure, it ships with an ADR.",
      ]},
    ],
  },
  {
    id: "k8s-cloud",
    title: "Cloud-native delivery checklist",
    kicker: "Delivery & operations",
    blocks: [
      { kind: "list", heading: "Every service, minimum bar", items: [
        "Health: liveness + readiness endpoints that tell the truth.",
        "Graceful shutdown: SIGTERM → stop accepting → drain → exit < 30s.",
        "Resource limits: CPU/memory requests + limits defined; OOM kills are architecture signals.",
        "Config from env/secret store; zero environment literals in images.",
        "Logs to stdout, structured JSON, with trace propagation.",
        "Metrics: RED for the service, USE for the pod; alert on SLO burn.",
      ]},
      { kind: "table", heading: "Rollout strategy picker", head: ["Situation", "Strategy"], rows: [
        ["Stateless, low risk, frequent", "Rolling (maxUnavailable small)"],
        ["Needs instant rollback, cost OK", "Blue-green"],
        ["Behavioral risk, big user surface", "Canary 1% → 10% → 50% → 100% on SLO signals"],
        ["Database change", "Expand-migrate-contract, always N-1 compatible"],
      ]},
    ],
  },
  {
    id: "security",
    title: "Security architecture baseline",
    kicker: "Security",
    blocks: [
      { kind: "list", heading: "Non-negotiables", items: [
        "AuthN on every request — including service-to-service (mTLS or workload identity).",
        "AuthZ least-privilege per action; deny by default at each boundary.",
        "Secrets only from vault/platform identity; rotation is routine, not heroic.",
        "TLS in transit; encryption at rest; key rotation tested.",
        "Input validation at the boundary; output encoding at the sink (OWASP Top 10 as CI gates).",
        "Structured audit log for authz failures and admin actions — no PII in clear.",
      ]},
      { kind: "table", heading: "Threat-modeling in one table", head: ["Trust boundary", "Ask"], rows: [
        ["Client ↔ API", "Who is this? What may this token do? Rate limits?"],
        ["Service ↔ service", "Is identity proven beyond the network? (zero trust)"],
        ["Our system ↔ third party", "What data leaves? What contract + egress controls?"],
        ["Human ↔ prod", "Break-glass process, audit, just-in-time access"],
      ]},
    ],
  },
  {
    id: "rag-ai-systems",
    title: "RAG & AI systems, fast",
    kicker: "AI-era architecture",
    blocks: [
      { kind: "list", heading: "The RAG pipeline in one pass", items: [
        "Chunk by document structure (sections, tables) — chunk quality caps everything downstream.",
        "Hybrid retrieval: dense embeddings + BM25 — vectors miss exact terms, keywords miss paraphrase.",
        "Re-rank top-k before generation — context-window ordering is the cheap quality win.",
        "Ground every answer with citations; verify source URLs still exist (citation validity).",
        "Evaluate retrieval and generation SEPARATELY — wrong-chunks and wrong-answers fail differently.",
      ]},
      { kind: "table", heading: "Model as dependency", head: ["Concern", "Pattern", "First move"], rows: [
        ["Provider outage / rate limit", "Gateway + circuit breaker", "Fail over to fallback model; fail fast with policy, not per-feature hacks"],
        ["Cost regression after prompt edit", "Semantic cache + output budgets", "Cache near-duplicates; cap output length; meter per feature"],
        ["Silent quality drop", "Golden set + eval gate", "Pin model versions; run evals in CI; rollback exists"],
        ["Leaked content across tenants", "ACL-shaped retrieval", "Filter the candidate set at retrieval, never post-filter"],
        ["Agent overreach", "Typed tools + budgets", "Least-privilege tool schemas; confirm irreversible steps; max steps/spend"],
      ]},
      { kind: "list", heading: "Prompts are deployments", items: [
        "A prompt edit ships through the same pipeline as code: eval → gate → version → rollback.",
        "'The provider updated the model' is not a changelog — pin versions.",
        "Log prompts/outputs as classified data: redact PII, set retention.",
      ]},
    ],
  },
  {
    id: "api-design",
    title: "API design & versioning",
    kicker: "API & contracts",
    blocks: [
      { kind: "table", heading: "Compatibility ladder", head: ["Change", "Safe?", "How"], rows: [
        ["Add optional field", "Yes", "Ship it; document it"],
        ["Add required field to requests", "No (breaking)", "New endpoint/version or make it optional with default"],
        ["Remove/rename field", "No (breaking)", "Deprecate with Sunset header → contract-test consumers → remove after window"],
        ["Change field meaning", "Never", "Add a new field; semantics are part of the contract"],
        ["Add error code", "Usually", "Keep documented codes stable; add enum values with a version note"],
      ]},
      { kind: "list", heading: "The non-negotiables", items: [
        "Version at URL or media type; publish sunset dates (Deprecation + Sunset headers).",
        "Keyset (cursor) pagination over offsets for any list that grows; cap page size server-side.",
        "Idempotency keys on every retriable write.",
        "Consistent errors: 401 = re-authenticate, 403 = not allowed; machine-readable error bodies.",
        "Contract tests both directions; the spec (OpenAPI/protobuf) is the single source of truth.",
      ]},
      { kind: "table", heading: "Rate limiting decisions", head: ["Choice", "Use when", "Watch out"], rows: [
        ["Token bucket", "Bursty-but-honest clients", "Burst capacity is a product decision"],
        ["Sliding window", "Strict averages, fairness", "More state per key"],
        ["Shared counter (Redis)", "True global budgets", "Hot key + storage dependency"],
        ["Per-instance", "Cheap, no dependency", "Admits fleet-size × intended budget"],
      ]},
    ],
  },
  {
    id: "observability-slo",
    title: "Observability & SLO math",
    kicker: "Delivery & operations",
    blocks: [
      { kind: "table", heading: "Nines → budget (28-day window)", head: ["SLO", "Downtime/28d", "Budget discipline"], rows: [
        ["99%", "6.7 h", "Weekly reviews catch leaks"],
        ["99.9%", "40.3 min", "Multi-window burn alerts"],
        ["99.95%", "20.2 min", "Canary gates mandatory"],
        ["99.99%", "4.0 min", "Multi-region rehearsal territory"],
      ]},
      { kind: "list", heading: "The alerting contract", items: [
        "Alert on symptoms (SLO burn, user-visible errors); route causes to tickets.",
        "Fast burn: budget exhausts < 1 day (~14×); slow burn: < 5 days (~6×) — page the first, ticket the second.",
        "Every alert has an owner, a runbook and a deprecation date.",
        "Latency is a distribution: report p50/p95/p99, never averages alone.",
      ]},
      { kind: "table", heading: "Telemetry triad", head: ["Signal", "Answers", "Discipline"], rows: [
        ["Traces", "Where did time/failure go across hops?", "Correlation ids end-to-end; deliberate sampling"],
        ["Metrics", "Is the system healthy right now?", "RED (rate/errors/duration) per service; USE per resource"],
        ["Logs", "What exactly happened in this request?", "Structured, keyed by trace id; payloads redacted"],
      ]},
    ],
  },
  {
    id: "capacity-unit-cost",
    title: "Capacity & unit cost",
    kicker: "Resilience & scale",
    blocks: [
      { kind: "list", heading: "The five capacity formulas", items: [
        "Utilization ρ = arrival rate / service capacity — keep ≤ 0.7 at peak.",
        "Wait ≈ ρ/(1−ρ) × service time — the non-linear queueing knee.",
        "Little's Law: L = λ × W — concurrency in flight = arrival rate × total latency.",
        "Availability chain = product of serial uptimes; parallel redundancy raises it.",
        "Instances = peak × growth margin / (per-instance capacity × 0.7 target).",
      ]},
      { kind: "table", heading: "Unit-cost hot spots", head: ["Line item", "Usual cause", "First fix"], rows: [
        ["Egress", "Chatty APIs, cross-region calls", "Co-locate, batch, compress"],
        ["Idle clusters", "Over-provisioned environments", "Env budgets + alarms; scale-to-zero for dev"],
        ["GPU spend (AI)", "No semantic cache, no model tiering", "Cache near-duplicates; small model for easy queries"],
        ["Storage growth", "No retention/downsampling", "Tier: hot → warm → cold with lifecycle rules"],
        ["Cross-AZ traffic", "Unaware placement", "Topology-aware routing/spread"],
      ]},
      { kind: "list", heading: "Cost is an SLO", items: [
        "Define the unit (per order/tenant/1k tokens) and dashboard it beside latency.",
        "Budgets with alarms per environment — dev clusters bill like prod if allowed.",
        "Every design doc prices its own decision: unit cost delta of the proposed change.",
      ]},
    ],
  },
  {
    id: "resilience-patterns",
    title: "Resilience patterns",
    kicker: "Resilience & scale",
    blocks: [
      { kind: "table", heading: "The containment kit", head: ["Pattern", "Stops", "Tune with"], rows: [
        ["Timeout + deadline", "Hanging calls piling threads", "Per-dependency deadline budget; propagate deadlines"],
        ["Retry + backoff + jitter", "Transient blips", "Retry budget (≤ 10% of calls); idempotency first"],
        ["Circuit breaker", "Cascading failure to a dead dependency", "Failure-rate threshold, half-open probes"],
        ["Bulkhead", "One dependency starving the pool", "Per-dependency and per-tenant-class pools"],
        ["Rate limiting", "Overload admission", "429 + Retry-After; per-tenant budgets"],
        ["Load shedding", "Death by queue depth", "Bounded queues; shed least-valuable work first"],
      ]},
      { kind: "list", heading: "Ordering rules", items: [
        "Idempotency before retries — always.",
        "Bulkheads cap concurrency; breakers stop calls; together they bound blast radius.",
        "Fail fast is useful work: serve the fallback, emit the signal that pages someone.",
        "Chaos test with a steady-state hypothesis and abort condition — before production injection.",
      ]},
      { kind: "table", heading: "State containment", head: ["Choice", "Buys", "Costs"], rows: [
        ["Region-owned keys", "No write conflicts, ever", "Cross-region latency for roaming users"],
        ["CRDT / LWW merge", "Offline writes anywhere", "Merge semantics to explain + test"],
        ["Synchronous replication", "Consistency across regions", "Inter-region latency on every write"],
      ]},
    ],
  },
  {
    id: "quality-attributes",
    title: "Quality attributes & tensions",
    kicker: "Architecture foundations",
    blocks: [
      { kind: "table", heading: "Attribute → first tactic → signal", head: ["Attribute", "Tactic", "Fitness signal"], rows: [
        ["Performance", "Latency budgets per route", "p95/p99 vs. budget in CI + RUM"],
        ["Scalability", "Stateless + keyed partitioning", "Load-test at peak × growth"],
        ["Availability", "Redundancy + rehearsed failover", "SLO burn rate"],
        ["Modifiability", "Enforced module boundaries", "Boundary lint + time-to-ship"],
        ["Testability", "Ports & adapters, pure core", "Domain tests with no I/O"],
        ["Observability", "Traces end-to-end", "Incident triage from telemetry only"],
        ["Deployability", "Trunk + flags + immutable artifacts", "DORA four keys"],
        ["Cost efficiency", "Unit metric + budgets", "Cost per unit trend"],
      ]},
      { kind: "list", heading: "The tension pairs to name out loud", items: [
        "Performance ↔ Modifiability: fast paths resist change — budget them to hot paths only.",
        "Consistency ↔ Availability: the CAP choice, per data type.",
        "Security ↔ Usability: shift friction to invisible controls.",
        "Scalability ↔ Simplicity: queues and sharding are complexity purchases.",
        "Cost ↔ Resilience: redundancy is idle spend until it isn't — price the risk.",
        "Observability ↔ Privacy: log dimensions and hashes, not payloads.",
      ]},
      { kind: "list", heading: "Writing it down", items: [
        "Quality scenarios: 'Under peak load (condition), checkout (stimulus) must respond p99 < 800ms (measure)' — no vague -ilities.",
        "Every ADR names the attributes it trades against.",
      ]},
    ],
  },
  {
    id: "agentic-guardrails",
    title: "Agentic guardrails, fast",
    kicker: "Age of AI",
    blocks: [
      { kind: "table", heading: "The accountability loop — one guard per stage", head: ["Stage", "Guard", "Skipped →"], rows: [
        ["Model proposes", "Structured output only; no executed effects", "Every hallucination is a production incident"],
        ["Policy verifies", "Typed schemas, allowlists, spend/step caps", "'The agent decided' becomes the audit answer"],
        ["Human approves", "Named, authenticated approver on consequential actions", "Accountability collapses; injection reaches production"],
        ["System executes", "Least-privilege pipeline, idempotent steps, rehearsed rollback", "Blast radius = whatever the runtime can reach"],
        ["Ledger records", "Append-only, hash-chained, queryable", "History reconstructed after the incident — by the suspects"],
      ]},
      { kind: "list", heading: "Tool rules (OWASP LLM06)", items: [
        "Typed, narrow tools; read-only by default; no dynamic grants",
        "Irreversible actions need a confirmation gate (dry-run first)",
        "Step budget, spend cap, rate limit on every loop — plus a kill switch",
        "Tool definitions are versioned artifacts; unknown servers fail closed",
      ]},
      { kind: "list", heading: "Before the agent ships", items: [
        "Autonomy rung (L0–L5) chosen and justified in an ADR",
        "Worst-case answer to 'what can a compromised agent do?' has a named blocker",
        "Evals gate model, prompt and tool changes",
        "Trace replay works for every run — the ledger answers who/what/when",
      ]},
    ],
  },
  {
    id: "llm-evals",
    title: "LLM evals, fast",
    kicker: "Age of AI",
    blocks: [
      { kind: "table", heading: "Test the three layers separately", head: ["Layer", "Metric", "Gate"], rows: [
        ["Retrieval", "recall@k, MRR on question→source pairs", "Index/Embedding/chunk changes"],
        ["Generation", "Groundedness, schema validity, task success", "Prompt/model changes"],
        ["End-to-end", "Resolution rate, cost per task, escalation correctness", "Feature releases"],
      ]},
      { kind: "list", heading: "Golden set discipline", items: [
        "Twenty real inputs (from logs, not imagination) is a start; grow by one per incident",
        "Version like code, review like fixtures",
        "Any model-as-judge is calibrated against human judgment before trusted",
        "A red eval gate either changes the decision or is consciously renegotiated — never ignored",
      ]},
      { kind: "table", heading: "Change → gate mapping", head: ["Change", "Must pass", "Also"], rows: [
        ["Prompt edit", "Generation evals", "Prompt versioned + diffed in review"],
        ["Model swap", "Full suite", "Version pinning + rollback rehearsed"],
        ["Embedding swap", "Retrieval metrics (dual index)", "Expand-migrate-contract"],
        ["Provider silent update", "Drift alarm fires", "Pin + compare, then decide"],
      ]},
    ],
  },
  {
    id: "injection-defence",
    title: "Prompt-injection defence, fast",
    kicker: "Age of AI",
    blocks: [
      { kind: "list", heading: "The three surfaces an attack rides", items: [
        "Input: emails, pages, logs, documents — data that carries instructions (OWASP LLM01)",
        "Output: model text flowing into SQL, shell, HTML — improper output handling (LLM05)",
        "Tools: poisoned descriptions, squatted names, rug-pulled behavior (LLM03)",
      ]},
      { kind: "table", heading: "Defense → where it lives", head: ["Defense", "Lives in", "Blocks"], rows: [
        ["Instruction/data separation", "Context assembler", "Hidden instructions becoming instructions"],
        ["Entitlement-filtered retrieval", "Retrieval layer (before ranking)", "Cross-tenant leakage + poisoning reach"],
        ["Typed tools + allowlist", "Tool registry", "Squatting, rug pulls, confused deputy"],
        ["Policy engine", "Application ring", "Unauthorized proposals of any origin"],
        ["Output handling per sink", "Execution boundary", "Injection into SQL/shell/HTML"],
        ["Human gate + ledger", "Approval + audit", "Anything that slipped past — with evidence"],
      ]},
      { kind: "list", heading: "Honest limits", items: [
        "No prompt wording fully fixes injection — defenses live in the substrate",
        "Assume the system prompt will be extracted (LLM07): no secrets in prompts",
        "Post-retrieval ACLs are too late — filter shapes the candidate set (LLM08)",
        "Test with a red-team set in CI, not with the one attack you happened to see",
      ]},
    ],
  },
  {
    id: "ai-gateway",
    title: "AI gateway wiring, fast",
    kicker: "Age of AI",
    blocks: [
      { kind: "table", heading: "The one seam between features and providers", head: ["Concern", "Gateway mechanism", "Without it"], rows: [
        ["Routing", "By capability, cost, input class", "Every feature hardcodes a provider"],
        ["Metering", "Per-feature spend + alarms", "The invoice is a mystery novel"],
        ["Caching", "Exact + semantic (embedding similarity)", "Near-duplicate questions re-bill"],
        ["Rate limits", "Per feature + per tenant", "One feature starves the rest"],
        ["Failover", "Circuit breakers over providers", "A vendor outage is your outage"],
        ["Policy", "Auth, redaction, classification, retention", "Prompts/logs become unclassified data"],
      ]},
      { kind: "list", heading: "Budgets that keep cost honest", items: [
        "Output-length caps and step budgets on loops (OWASP LLM10)",
        "Per-feature token budget enforced at the gateway — like a bundle budget, with CI teeth",
        "Unit cost (per request/tenant/1k tokens) tracked from day one",
        "Alarm on sudden spend deltas: a 'small' prompt change is a deployment",
      ]},
      { kind: "list", heading: "Model-agnostic by construction", items: [
        "Features speak one internal contract; providers sit behind the gateway",
        "Version pinning per feature; upgrades are gated migrations",
        "Failover tested quarterly like a restore drill",
      ]},
    ],
  },
  {
    id: "ops-incident-comms",
    title: "Incident comms, first hour",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Cadence by severity", head: ["Sev", "Status page", "Internal update"], rows: [
        ["SEV-1", "≤ 20 min, then every 30", "Exec brief every 60 min"],
        ["SEV-2", "≤ 45 min, then hourly", "Stakeholders hourly"],
        ["SEV-3", "Support brief only", "Ticket + channel note"],
        ["SEV-4", "None", "Backlog entry"],
      ]},
      { kind: "list", heading: "Every status update carries", items: [
        "What happened (plain language, no service names nobody knows)",
        "Who is affected and how (journeys, not components)",
        "What we are doing (mitigation first: 'we rolled back', not 'we are investigating K8s etcd')",
        "Next update time — and keep the promise even if it says 'no change'",
      ]},
      { kind: "list", heading: "Comms lead anti-flails", items: [
        "No speculation on cause before evidence — 'we are investigating' is a complete sentence",
        "Support gets talking points BEFORE the press does",
        "The IC approves every external message; one voice",
        "Execs get impact + ETA, not stack traces",
      ]},
    ],
  },
  {
    id: "ops-slo-recipe",
    title: "SLOs in one afternoon",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Journey → SLI → target", head: ["Journey", "SLI (at the seam)", "Starter target"], rows: [
        ["Checkout / payment", "Success rate + p99", "99.95% · p99 ≤ 500 ms"],
        ["Core API reads", "Success rate + p99", "99.9% · p99 ≤ 300 ms"],
        ["Search / discovery", "Success rate + p95", "99.5% · p95 ≤ 800 ms"],
        ["Async delivery", "Freshness (data age)", "p95 age ≤ 5 min"],
        ["Admin / internal", "Availability", "99.0%"],
      ]},
      { kind: "list", heading: "The four moves", items: [
        "Measure SLI where users experience it (gateway, page load, journey completion)",
        "Target from criticality tiers — tighter for money and identity, looser for delight",
        "Write the budget policy: what freezes at 0% budget, who reviews at 25%",
        "Dashboard shows budget remaining next to deployments",
      ]},
      { kind: "table", heading: "Budget intuition (28-day window)", head: ["Target", "Full-outage minutes", "Bad requests at 100 rps"], rows: [
        ["99%", "403 min (~6.7 h)", "20.2M"],
        ["99.9%", "40.3 min", "2.0M"],
        ["99.99%", "4.0 min", "202k"],
      ]},
    ],
  },
  {
    id: "ops-burn-alerts",
    title: "Burn-rate alerting quick card",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "The four SRE Workbook pairs", head: ["Short window", "Long window", "Threshold", "Action"], rows: [
        ["1 h", "5 min", "14.4×", "Page (eats 2% of budget in 1 h)"],
        ["6 h", "30 min", "6×", "Page"],
        ["3 d", "6 h", "1×", "Ticket"],
        ["6 d", "3 d", "0.5×", "Ticket"],
      ]},
      { kind: "list", heading: "Why two windows", items: [
        "Short window alone: noise and spikes page constantly",
        "Long window alone: detection too late to save the budget",
        "Agreement of both = sustained burn worth waking someone",
      ]},
      { kind: "list", heading: "Alert content contract", items: [
        "Journey name + which SLO is burning",
        "Link to the budget graph and the runbook",
        "Nothing else — diagnosis happens on the dashboard, not in the pager",
      ]},
    ],
  },
  {
    id: "ops-capacity-math",
    title: "Capacity quick math",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Four equations that run the fleet", head: ["Law", "Formula", "Use"], rows: [
        ["Little's Law", "L = λ × W", "Concurrency from arrivals + duration"],
        ["Offered load", "A = λ × service time (Erlangs)", "How many servers you need at ρ = A/c"],
        ["Erlang-C wait", "Wq = Lq / λ, Lq = Pw·ρ/(1−ρ)", "p95 wait targets for pools"],
        ["Failover check", "peak / (capacity / 2) ≤ ceiling", "Does 2× failover survive?"],
      ]},
      { kind: "table", heading: "Utilization ceilings by tier", head: ["Tier", "Ceiling at peak", "Why"], rows: [
        ["Stateless API", "50–60%", "Absorbs 2× failover + bursts"],
        ["Stateful primary (DB)", "40–50%", "Failover doubles read load; recovery needs headroom"],
        ["Queues", "60–70% of drain rate", "Backlog drains before it compounds"],
        ["Cache hit service", "70%", "Miss storms shift load to origin"],
      ]},
      { kind: "list", heading: "The knee in one line", items: [
        "Wait grows as ρ/(1−ρ): at 80% utilization you queue 4× versus 50% — and the curve goes vertical past 90%",
      ]},
    ],
  },
  {
    id: "ops-finops-guardrails",
    title: "FinOps guardrails",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Inform → Optimize → Operate", head: ["Phase", "Habit", "Artifact"], rows: [
        ["Inform", "Tag everything; showback monthly", "Allocation report per team/tenant"],
        ["Optimize", "Top-10 cost lines in reviews; commitments on the floor", "ADR for any regression"],
        ["Operate", "Growth alarms; unit economics trend", "Cost-per-request dashboard"],
      ]},
      { kind: "list", heading: "Rules that survive org politics", items: [
        "Showback a full quarter before chargeback — trust before invoices",
        "Alarm on growth RATE (3× MoM), not just absolute spend",
        "Commit to the stable baseline; spot/burst the peak — never commit to a peak",
        "Egress and cross-AZ chatter are design smells: fix the topology, not the contract",
      ]},
      { kind: "table", heading: "Unit-economics sanity shares", head: ["Share of infra bill", "Healthy shape", "Signal when broken"], rows: [
        ["Compute", "40–60%", "Compute-heavy → the design won't scale cheaply"],
        ["Storage + egress", "20–40%", "Egress-heavy → chatty topology, payloads too fat"],
        ["Fixed (control planes, licenses)", "≤ 30%", "Fixed-heavy → consolidation or scale will fix it"],
      ]},
    ],
  },
  {
    id: "ops-strangler-checklist",
    title: "Strangler execution checklist",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Six stages, one line each", head: ["Stage", "Done-when"], rows: [
        ["1. Seams", "Smallest valuable capability chosen by traffic & risk, owner on both sides"],
        ["2. Router", "Per-route split is config; fallback to legacy is one flip"],
        ["3. Shadow", "Diff parity ≥ 99.9% on real traffic; latency within budget"],
        ["4. CDC sync", "Lag within SLO; reconciliation finds zero drift on a soak window"],
        ["5. Cutover", "5→25→50→100 through gates; writes after reads; rollback rehearsed"],
        ["6. Decommission", "Zero inbound calls verified; snapshot archived; tombstone elapsed; deleted"],
      ]},
      { kind: "list", heading: "The seven gates (sign before each increment)", items: [
        "Contract tests green on both implementations",
        "Shadow parity ≥ agreed threshold on a full weekday",
        "Replication lag p99 within freshness SLO (7 days)",
        "Reconciliation: zero unexplained mismatches",
        "Rollback executed in a drill within 7 days",
        "Error-budget burn < 1× at the current split",
        "Owner sign-off recorded (ADR/checklist with date)",
      ]},
      { kind: "list", heading: "Never", items: [
        "Dual-write 'temporarily'",
        "Cut reads and writes at once",
        "Bypass the router 'just for this one call'",
      ]},
    ],
  },
  {
    id: "ops-postmortem-template",
    title: "Blameless postmortem skeleton",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Eight sections, the ask", head: ["Section", "The ask"], rows: [
        ["Impact", "Who, how bad, how long — in numbers finance can quote"],
        ["Timeline", "Timestamped facts from the scribe log; no narrative"],
        ["Detection & response", "Alert vs. report; impact→declaration gap; what slowed response"],
        ["Root causes", "Trigger + enabling conditions, plural, systemic"],
        ["What went well", "The load-bearing parts that must survive the action items"],
        ["What went poorly", "System properties, not people failures"],
        ["Lucky vs. good", "Name the luck or you budget for it"],
        ["Action items", "Owner + date + size, tied to each contributing factor"],
      ]},
      { kind: "list", heading: "Blameless in practice", items: [
        "Assume everyone acted reasonably given the information and incentives they had",
        "'The operator ran the wrong command' → 'the pipeline allowed typed-by-hand SQL near customer data'",
        "48-hour deadline while context is fresh; scribe log is the source of truth",
        "Track action-item retirement rate — stale items reopen the review",
      ]},
    ],
  },
  {
    id: "ops-oncall-hygiene",
    title: "On-call hygiene card",
    kicker: "Field Ops",
    blocks: [
      { kind: "table", heading: "Page quality gates", head: ["Gate", "Rule"], rows: [
        ["Runbook", "No runbook → no page (fix or demote)"],
        ["Action", "No runnable action → ticket, not sleep"],
        ["Symptom", "Cause alerts → tickets; only SLO burn pages"],
        ["Dedup", ">3 sibling pages in one incident → grouping, not more pages"],
      ]},
      { kind: "list", heading: "Rotation health", items: [
        "≤ 1 week rotations; written handovers",
        "Escalation is a timer (5 min unacked), not a reflex ping",
        "Post-incident recovery days are policy",
        "Pages per engineer per week: the number that predicts burnout",
        "Toil capped (≈50%): beyond it, stop features and fund automation",
      ]},
      { kind: "table", heading: "Toil sources and the verdict", head: ["Source", "Automatable", "Move"], rows: [
        ["Manual deploys", "now", "Pipeline + gates"],
        ["False pages", "later", "Symptom alerting"],
        ["Hand-run data fixes", "now", "Scripted + reviewed runbook"],
        ["Cert ceremonies", "now", "Automated rotation + monitoring"],
        ["Drift meetings", "later", "Fitness functions in CI"],
        ["Review writing", "human-forever", "Keep the judgment, automate the ceremony"],
      ]},
    ],
  },
];
