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
];
