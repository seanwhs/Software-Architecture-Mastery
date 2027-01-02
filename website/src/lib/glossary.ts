/** Glossary + flashcard data — one source for the /glossary route and spaced-repetition study mode. */

export interface GlossaryTerm {
  term: string;
  def: string;
  category: GlossaryCategory;
  module?: string; // M1..M6 when part of the core course modules
}

export type GlossaryCategory =
  | "Principles"
  | "Architecture"
  | "Data"
  | "Distributed systems"
  | "Delivery & ops"
  | "Security"
  | "Frontend"
  | "AI-era systems";

const GLOSSARY_CORE: GlossaryTerm[] = [
  { term: "Abstraction", def: "Hiding detail behind a stable interface so callers reason about what, not how. Good abstractions leak less; bad ones leak everywhere.", category: "Principles" },
  { term: "Access control list (ACL)", def: "A list attached to a resource stating which subjects may perform which actions on it.", category: "Security" },
  { term: "Aggregate (DDD)", def: "A cluster of domain objects treated as one consistency unit; invariants hold inside the aggregate boundary and changes enter through its root.", category: "Architecture", module: "M3" },
  { term: "AMAT", def: "Average Memory Access Time: hit time + miss ratio × miss penalty. The arithmetic behind every cache decision.", category: "Data" },
  { term: "Anti-corruption layer", def: "A translation boundary that stops another system's model from leaking into yours — adapters translate foreign concepts to your ubiquitous language.", category: "Architecture", module: "M3" },
  { term: "API gateway", def: "A single entry point handling routing, authentication, rate limiting and telemetry for backend services; transport concerns only, no domain logic.", category: "Architecture" },
  { term: "At-least-once delivery", def: "A messaging guarantee where messages arrive one or more times — consumers must deduplicate or be idempotent.", category: "Distributed systems" },
  { term: "Availability", def: "The fraction of time a system responds correctly: successful requests ÷ total valid requests, measured against an SLO.", category: "Delivery & ops" },
  { term: "Backpressure", def: "Signaling producers to slow down when consumers can't keep up — bounded queues, credits, or explicit rejection (429).", category: "Distributed systems" },
  { term: "BFF (Backend for Frontend)", def: "An API tier tailored to one client family (web, mobile) that composes backend services into the exact shape that client needs.", category: "Architecture" },
  { term: "Big-O notation", def: "How cost grows with input size. Architects use it to reason about algorithmic ceilings before they become incidents.", category: "Principles" },
  { term: "Blue-green deployment", def: "Running two identical environments and switching traffic between them for instant rollback at the cost of double capacity.", category: "Delivery & ops" },
  { term: "Bounded context", def: "A DDD boundary inside which a model and its language are consistent; the same word may mean different things in different contexts.", category: "Architecture", module: "M3" },
  { term: "Bulkhead", def: "Isolating resources (pools, threads, instances) per dependency so one failing dependency cannot exhaust shared capacity.", category: "Delivery & ops" },
  { term: "Cache-aside", def: "The application reads the cache first, misses to the source, and populates the cache — the app owns invalidation.", category: "Data" },
  { term: "CAP theorem", def: "During a network partition a distributed store must choose consistency or availability; partitions are inevitable, so the choice matters.", category: "Distributed systems" },
  { term: "Canary release", def: "Routing a small slice of traffic to a new version and comparing its SLO signals against stable before promoting.", category: "Delivery & ops" },
  { term: "Catalog of quality attributes", def: "The measurable '-ilities' — availability, latency, security, modifiability — that architecture decisions trade against each other.", category: "Architecture" },
  { term: "Chaos engineering", def: "Disciplined experiments that inject realistic failures to verify resilience and rehearse recovery within a chosen blast radius.", category: "Delivery & ops" },
  { term: "Circuit breaker", def: "A wrapper that trips after repeated dependency failures, failing fast and probing periodically instead of hammering a dead dependency.", category: "Delivery & ops" },
  { term: "CQRS", def: "Command Query Responsibility Segregation: separate models for writing (invariants) and reading (shape and speed).", category: "Architecture", module: "M4" },
  { term: "Contract testing", def: "Tests that verify the agreement between a service's API and its consumers, so integrations break at build time, not runtime.", category: "Architecture" },
  { term: "Conway's law", def: "Organizations design systems that mirror their communication structure. Design team boundaries deliberately if you want system boundaries deliberately.", category: "Architecture" },
  { term: "Correlation ID", def: "An identifier propagated across every hop of a request (headers, messages, logs) so its whole journey can be reconstructed.", category: "Delivery & ops" },
  { term: "Coupling", def: "The degree to which modules depend on each other's internals. High coupling turns every change into a campaign.", category: "Principles", module: "M1" },
  { term: "Cohesion", def: "How strongly a module's contents belong together. High cohesion means one reason to change; low cohesion means a grab-bag.", category: "Principles", module: "M1" },
  { term: "CRC card", def: "Class-Responsibility-Collaborator card: a lightweight design tool for exploring object roles before writing code.", category: "Principles" },
  { term: "Circuit breaker half-open state", def: "The probing state of a tripped breaker: limited test requests pass; success closes it, failure reopens it.", category: "Delivery & ops" },
  { term: "Dead letter queue", def: "Where messages go after repeated processing failure, so poison messages are visible, inspectable and replayable.", category: "Distributed systems" },
  { term: "Declarative infrastructure", def: "Describing desired state (IaC, Kubernetes manifests) rather than steps; the platform converges reality toward the declaration.", category: "Delivery & ops" },
  { term: "Denormalization", def: "Deliberately duplicating or precomputing data to serve reads faster, accepting the cost of keeping copies in sync.", category: "Data" },
  { term: "Dependency inversion", def: "High-level policy depends on abstractions; low-level details implement them. The 'D' in SOLID and the engine of ports & adapters.", category: "Principles", module: "M3" },
  { term: "Dependency rule", def: "In clean/hexagonal architectures: source-code dependencies point inward, toward the domain; everything else depends on it.", category: "Architecture", module: "M3" },
  { term: "Domain event", def: "A fact that happened in the domain, named in past tense (OrderPlaced), carrying the data other contexts need to react.", category: "Architecture", module: "M3" },
  { term: "DRY", def: "Don't Repeat Yourself — duplication of KNOWLEDGE, not of text. Two similar lines that change for different reasons are not duplication.", category: "Principles", module: "M1" },
  { term: "Durable execution", def: "Workflow engines that persist execution state so long-running processes survive crashes and resume where they left off.", category: "Distributed systems" },
  { term: "Error budget", def: "1 − SLO target: the tolerated amount of failure per window. Spent on experiments and releases; exhausted budgets halt feature work.", category: "Delivery & ops" },
  { term: "Event sourcing", def: "Persisting state as an append-only log of domain events; current state is a deterministic fold over the stream.", category: "Data" },
  { term: "Eventual consistency", def: "Replicas converge to the same value if no new writes arrive — correct in aggregate, surprising moment to moment.", category: "Distributed systems" },
  { term: "Fitness function", def: "An automated, objective test of an architectural characteristic — bundle budgets, boundary lints, chaos experiments.", category: "Architecture", module: "M5" },
  { term: "Feature flag", def: "A runtime toggle decoupling deploy from release; a code path with an owner and an expiry date.", category: "Delivery & ops" },
  { term: "Grafana", def: "An open dashboard and visualization layer commonly placed over metrics stores like Prometheus.", category: "Delivery & ops" },
  { term: "Graceful degradation", def: "Designing reduced-but-useful service under failure: cached answers, disabled features, queues absorbing writes.", category: "Delivery & ops" },
  { term: "Heartbeat", def: "A periodic signal proving a component is alive; absence triggers replacement or alerts.", category: "Delivery & ops" },
  { term: "Hexagonal architecture", def: "Ports & adapters: the domain at the center, use cases around it, technology plugged in as interchangeable adapters.", category: "Architecture", module: "M3" },
  { term: "Idempotency", def: "Repeating an operation has the same effect as doing it once — the safety property that makes retries and at-least-once delivery acceptable.", category: "Principles" },
  { term: "Idempotency key", def: "A client-generated identifier persisted with an operation's outcome so replays return the recorded result instead of re-executing.", category: "Distributed systems" },
  { term: "Idempotent consumer", def: "A message handler that deduplicates by event ID (processed-keys table) so duplicate delivery causes no duplicate effects.", category: "Distributed systems" },
  { term: "Immutable infrastructure", def: "Servers/containers are replaced, never patched in place; every deploy produces a new versioned artifact.", category: "Delivery & ops" },
  { term: "KISS", def: "Keep It Simple: the smallest design that clearly solves the problem. Complexity is a liability you pay for every day after.", category: "Principles", module: "M1" },
  { term: "Kubernetes", def: "A container orchestrator: declarative desired state, scheduling, health-gated rollout and self-healing for containerized workloads.", category: "Delivery & ops" },
  { term: "Latency numbers every programmer should know", def: "Rough orders of magnitude: L1 cache ~1ns, RAM ~100ns, SSD ~100µs, same-region RTT ~1ms, cross-continent ~150ms.", category: "Principles" },
  { term: "Little's Law", def: "L = λW: average items in a system equals arrival rate × average time in system. Links concurrency, throughput and latency.", category: "Data" },
  { term: "Load shedding", def: "Deliberately rejecting excess load early (429 + Retry-After) so the system stays healthy for the requests it accepts.", category: "Distributed systems" },
  { term: "LRU cache", def: "Least-Recently-Used eviction: bounded memory that keeps hot entries and evicts the coldest — the default cache policy.", category: "Data" },
  { term: "Merkle tree", def: "A hash tree enabling efficient, verifiable comparison of large data sets between replicas.", category: "Distributed systems" },
  { term: "Message broker", def: "Middleware (RabbitMQ, Kafka, SQS) that routes, buffers and delivers messages between producers and consumers.", category: "Distributed systems" },
  { term: "Microservices", def: "Independently deployable services aligned to business capabilities with their own data; team-scale architecture, not a default.", category: "Architecture", module: "M4" },
  { term: "Modular monolith", def: "One deployable with enforced internal module boundaries — most of the structure, none of the network tax.", category: "Architecture" },
  { term: "Monotonic reads", def: "A session guarantee: once a client reads a value, it never later reads an older one — even across replicas.", category: "Distributed systems" },
  { term: "MTBF / MTTR", def: "Mean Time Between Failures / Mean Time To Recover — reliability arithmetic that measures what users actually feel.", category: "Delivery & ops" },
  { term: "N+1 query", def: "One query plus one per item in the result. The classic ORM performance trap; batch or join instead.", category: "Data" },
  { term: "Nines", def: "Availability shorthand: 99.9% = 8.77h down/year; 99.99% = 52.6min. Each extra nine multiplies cost.", category: "Delivery & ops" },
  { term: "OAuth 2.0", def: "A delegation framework for access tokens: clients obtain scoped tokens from authorization servers to call resource servers.", category: "Security" },
  { term: "OIDC (OpenID Connect)", def: "An identity layer over OAuth 2.0: ID tokens prove who the user is; access tokens prove what they may do.", category: "Security" },
  { term: "Outbox pattern", def: "Writing events to a table in the same transaction as the state change, then relaying them — eliminating the dual-write bug.", category: "Distributed systems" },
  { term: "PACELC", def: "CAP extended: even Without partitioning, systems trade Latency against Consistency.", category: "Distributed systems" },
  { term: "Pagination", def: "Serving large result sets in pages (offset or cursor/keyset). Cursor pagination stays correct under concurrent writes.", category: "Frontend" },
  { term: "Polyglot persistence", def: "Using different stores for different access patterns — relational for invariants, KV for lookups, search for relevance.", category: "Data" },
  { term: "Ports and adapters", def: "The hexagonal vocabulary: ports are interfaces the domain owns; adapters are interchangeable implementations plugged into them.", category: "Architecture", module: "M3" },
  { term: "Prometheus", def: "A metrics scraper and time-series store; the de facto standard for service RED metrics and alerting rules.", category: "Delivery & ops" },
  { term: "Queue", def: "Point-to-point messaging: each message processed by exactly one consumer — work distribution, not broadcast.", category: "Distributed systems" },
  { term: "Rate limiting", def: "Bounding request rates per client (token bucket, leaky bucket) to protect shared capacity and enable fair use.", category: "Delivery & ops" },
  { term: "Read replica", def: "A copy of a database serving read traffic; lag between primary and replica is the consistency price.", category: "Data" },
  { term: "Read-your-writes", def: "A session guarantee that a client's own writes are visible to its subsequent reads — route those reads to the primary.", category: "Distributed systems" },
  { term: "RED metrics", def: "Rate, Errors, Duration — the minimal service dashboard; pair with USE (Utilization, Saturation, Errors) for resources.", category: "Delivery & ops" },
  { term: "Repository pattern", def: "A collection-like interface over persistence, keeping domain logic free of storage vocabulary.", category: "Architecture", module: "M3" },
  { term: "Retry with backoff", def: "Retrying transient failures with exponentially growing, jittered delays and a budget — never a tight loop.", category: "Delivery & ops" },
  { term: "Round-robin DNS", def: "Distributing requests across IPs via DNS answers; coarse-grained and slow to react compared to a load balancer.", category: "Delivery & ops" },
  { term: "Saga", def: "A multi-service workflow as a sequence of local transactions with compensating actions instead of distributed locks.", category: "Distributed systems" },
  { term: "Scale cube", def: "AKF's three scaling axes: X (clone), Y (split by function), Z (shard by data).", category: "Architecture" },
  { term: "Serverless", def: "Managed, event-driven, scale-to-zero execution (FaaS) with per-invocation billing — and platform constraints.", category: "Delivery & ops" },
  { term: "Service mesh", def: "Infrastructure layer (sidecars) providing mTLS, retries and telemetry between services, taking those concerns out of app code.", category: "Delivery & ops" },
  { term: "Session affinity", def: "Routing a client's requests to the same instance (sticky sessions) — convenient, but it couples scaling to state.", category: "Delivery & ops" },
  { term: "Sharding", def: "Partitioning data across nodes by a key; write scaling at the price of cross-shard transactions and resharding pain.", category: "Data" },
  { term: "Single-flight", def: "Coalescing concurrent identical requests into one backend call — the standard cache stampede defense.", category: "Data" },
  { term: "SLA / SLO / SLI", def: "Agreement (contract), Objective (target), Indicator (measurement) — the reliability accountability chain.", category: "Delivery & ops" },
  { term: "Snapshot", def: "A point-in-time state capture used to bound event-sourcing replay time or for backups.", category: "Data" },
  { term: "Stateless service", def: "No local state between requests — any replica can serve any request, which is what makes horizontal scaling honest.", category: "Architecture" },
  { term: "Strangler fig", def: "Incrementally replacing a legacy system behind a routing façade, one capability at a time, until the old core is gone.", category: "Architecture" },
  { term: "Sticky session", def: "See session affinity — load balancing pinned to a server instance.", category: "Delivery & ops" },
  { term: "Structured logging", def: "Logs as typed fields (JSON), not prose — queryable, correlated, and alertable; never log secrets.", category: "Delivery & ops" },
  { term: "TDD (Test-Driven Development)", def: "Red-green-refactor: write the failing test that encodes the requirement, then make it pass.", category: "Principles" },
  { term: "Three-tier architecture", def: "Presentation, logic and data tiers — the classic separation that web apps still implement in one form or another.", category: "Architecture", module: "M2" },
  { term: "Throughput", def: "Work completed per unit time (req/s, jobs/min). Latency and throughput are related but not interchangeable.", category: "Principles" },
  { term: "Token bucket", def: "Rate limiting where tokens accrue at a steady rate and burst up to bucket capacity — allows short bursts, enforces sustained limits.", category: "Delivery & ops" },
  { term: "Two-phase commit (2PC)", def: "A blocking atomic-commit protocol across participants; coordinator failure can hold locks — hence sagas often preferred.", category: "Distributed systems" },
  { term: "Ubiquitous language", def: "The shared, precise vocabulary of a bounded context used identically in conversation, code and documents.", category: "Architecture", module: "M3" },
  { term: "Versioning (API)", def: "Managing API evolution: additive-first, explicit versions, dated deprecations and 410s with migration pointers.", category: "Architecture" },
  { term: "Vertical vs horizontal scaling", def: "Bigger machine vs more machines. Stateless design and sharding are what make the horizontal path real.", category: "Architecture" },
  { term: "Virtual thread / async concurrency", def: "Cheap concurrency constructs that make blocking-style code scale to many concurrent requests without thread-pool ceilings.", category: "Frontend" },
  { term: "Webhook", def: "An HTTP callback your system receives when an event happens elsewhere — the simplest integration contract.", category: "Distributed systems" },
  { term: "Write-ahead log (WAL)", def: "Append-only log written before applying changes — the durability core of most databases.", category: "Data" },
  { term: "YAGNI", def: "You Aren't Gonna Need It: don't build capability until a real requirement demands it. Speculative flexibility is a cost, not an asset.", category: "Principles", module: "M1" },
  { term: "Zero trust", def: "Security model assuming breach: authenticate and authorize every request regardless of network location; least privilege everywhere.", category: "Security" },
  { term: "Zipkin / Jaeger", def: "Distributed tracing backends that store and visualize spans collected via OpenTelemetry.", category: "Delivery & ops" },
];

/** v2.0 expansion terms — 74 additions including the new AI-era systems category. */
const GLOSSARY_EXPANSION: GlossaryTerm[] = [
  { term: "Consistent hashing", def: "Distributes keys over a ring so adding or removing nodes moves only ~1/n of the keys instead of remapping everything — the backbone of caches, sharding and CDNs.", category: "Distributed systems" },
  { term: "Hot partition", def: "A shard or queue that receives disproportionate traffic because one key (a celebrity account, a flagship tenant) skewing the hash. Mitigations: hot-key caching, salting, routing directories.", category: "Distributed systems" },
  { term: "Quorum", def: "The minimum number of replicas that must acknowledge a read or write (R + W > N for overlap). Quorums tune the consistency–latency–availability dial per operation.", category: "Distributed systems" },
  { term: "Vector clock", def: "A logical timestamp structure that tracks causal history across replicas, letting systems distinguish 'concurrent' from 'ordered' events without wall clocks.", category: "Distributed systems" },
  { term: "Gossip protocol", def: "Peer-to-peer state dissemination where nodes periodically exchange state with random peers — eventually consistent, resilient, and slowly converging.", category: "Distributed systems" },
  { term: "Split brain", def: "Two partitions each believe they are primary and accept writes. Prevented by quorum fencing or witness nodes; the aftermath requires careful reconciliation.", category: "Distributed systems" },
  { term: "Leader election", def: "The process by which replicas agree on a single coordinator/primary. Good implementations pair with fencing so a deposed leader cannot keep writing.", category: "Distributed systems" },
  { term: "Fencing token", def: "A monotonically increasing number issued with each new lease/leadership, checked on every write — so a stale leader with expired authority is rejected by storage.", category: "Distributed systems" },
  { term: "Clock skew", def: "The difference between machines' clocks. Distributed systems use logical clocks (lamport/vector) and hybrid setups because skew makes 'what happened first' unreliable.", category: "Distributed systems" },
  { term: "Consensus", def: "The problem of replicas agreeing on one value despite failures (Raft, Paxo-style protocols). The backbone of leader election, distributed locks and replicated state machines.", category: "Distributed systems" },
  { term: "Cell", def: "A self-contained deployment stack (compute + its own data) serving a subset of tenants, so failures and deploys affect one cell rather than the fleet.", category: "Architecture" },
  { term: "Blast radius", def: "The set of things a single failure, credential leak or bad deploy can harm. Architecture's resilience job is to design boundaries that shrink it.", category: "Architecture" },
  { term: "Walking skeleton", def: "The thinnest end-to-end version of the system — one real user outcome through every layer — built first to prove the architecture before fleshing it out.", category: "Architecture" },
  { term: "Architectural drift", def: "The slow divergence between the documented architecture and the built one. Measured by fitness functions and drift dashboards; cured by paved roads, not memos.", category: "Architecture" },
  { term: "Architecture decision record", def: "A short, numbered, immutable document capturing context, options, decision and consequences for one architectural choice — superseded, never edited.", category: "Architecture" },
  { term: "Composition root", def: "The single place where concrete implementations are wired to abstractions at startup — the hexagonal system's assembly point.", category: "Architecture" },
  { term: "Vertical slice", def: "A thin feature cut through all layers (UI → logic → data) rather than horizontal technical layers — the unit of walking-skeleton delivery and modular design.", category: "Architecture" },
  { term: "Cross-cutting concern", def: "Behavior needed everywhere (logging, auth, retries, tenancy). Architectures decide where it lives: framework, decorator, sidecar, or platform.", category: "Architecture" },
  { term: "Fine-tuning", def: "Continuing model training on your data to change style/format/behavior. Fits tone and structure, not living knowledge — freshness belongs to retrieval.", category: "AI-era systems" },
  { term: "Branch by abstraction", def: "Creating an abstraction seam in code so large changes can be developed incrementally on main, switching implementations when ready.", category: "Architecture" },
  { term: "Model version pinning", def: "Fixing the exact model version (and prompt template) a feature uses, with an explicit upgrade process — 'the provider updated it' is not a changelog.", category: "AI-era systems" },
  { term: "Conflict resolution", def: "The policy applied when concurrent writes diverge: last-writer-wins, CRDT merge, region ownership, or ask-the-user. A per-data-type product decision, not an implementation detail.", category: "Distributed systems" },
  { term: "Exactly-once delivery", def: "The transport claim that each message processes once. True exactly-once effects require application-level dedupe (idempotent consumer); treat broker guarantees as exactly-once processing within scoped transactions at best.", category: "Distributed systems" },
  { term: "Autoscaling", def: "Automatic capacity adjustment from a measured signal. A feedback loop with delays: bound per-step changes, damp with stabilization windows, and scale down slower than up — or the controller amplifies the overload it responds to.", category: "Delivery & ops" },
  { term: "Admission control", def: "Deciding at the edge whether a request enters the system at all: priority classes, rate limits, adaptive concurrency. Overload becomes an explicit 429 instead of a queue that explodes.", category: "Delivery & ops" },
  { term: "Backfill", def: "Recomputing historical data through a new pipeline or schema. Run in batches behind the live traffic, idempotently, with progress visible — the migration workhorse that decides your cutover calendar.", category: "Data" },
  { term: "Change failure rate", def: "The fraction of deployments causing degraded service (DORA metric). Progressive delivery lowers it per incident — a canary failure is 5% of a fleet, not all of it.", category: "Delivery & ops" },
  { term: "Deployment window", def: "A scheduled interval for risky changes. A guardrail, not a strategy: it bounds who is awake when things break, and it never substitutes for canaries, gates and rehearsed rollbacks.", category: "Delivery & ops" },
  { term: "Smoke test", def: "A minimal post-deploy verification that the system's critical path actually works — the per-node check that would have caught Knight Capital's mis-deployed server in seconds.", category: "Delivery & ops" },
  { term: "Synthetic monitoring", def: "Scripted probes that exercise user journeys from outside (login, checkout, search) so you detect breakage before the first real user does. Complements RUM: synthetics test the happy path; users find the rest.", category: "Delivery & ops" },
  { term: "Trunk-based development", def: "Short-lived branches merged to trunk within days, shipped dark behind flags. Pairs with progressive delivery: small reversible changes are what canaries can actually evaluate.", category: "Delivery & ops" },
  { term: "Observability", def: "The ability to answer questions about a system's internal state from its outputs — metrics, logs, traces — without shipping new code. The precondition for every other Field Ops practice.", category: "Delivery & ops" },
  { term: "Status page", def: "The user-facing incident communication surface: what happened, who is affected, what is being done, next update time. Comms on cadence — even when the update is 'no change' — is how trust survives incidents.", category: "Delivery & ops" },
  { term: "Warm standby", def: "A recovery environment running at reduced capacity, continuously synced. Legitimately rehearsed standby is resilience; never-exercised standby is decorative redundancy — drill failover to know which you have.", category: "Delivery & ops" },
  { term: "Kill switch", def: "A pre-built, tested control that disables a feature or dependency in one action — the fastest rollback in the industry, and the guard that turns a bad deploy from an outage into a config flip.", category: "Delivery & ops" },
  { term: "Postmortem", def: "A blameless written review after an incident: impact, timeline from the scribe log, contributing factors plural, luck separated from good, and owned dated action items tracked to retirement.", category: "Delivery & ops" },
  { term: "Information hiding", def: "Designing modules around secrets — implementation decisions that may change — so each module hides something the rest of the system need not know.", category: "Principles" },
  { term: "Connascence", def: "A finer-grained vocabulary for coupling: two components are connascent if a change in one requires a matching change in the other (name, type, position, algorithm…).", category: "Principles" },
  { term: "Postel's law", def: "Be conservative in what you send, liberal in what you accept — at protocol edges. Post-2020 nuance: accept liberally at trust boundaries only after validation, or it becomes a security hole.", category: "Principles" },
  { term: "Sunk cost fallacy", def: "Continuing an architecturally failing approach because 'we've already invested'. ADRs and kill criteria are the countermeasure: revisit on evidence.", category: "Principles" },
  { term: "Semantic search", def: "Matching by meaning rather than keywords: queries and documents are embedded into a shared vector space and compared by similarity — the retrieval layer under RAG.", category: "AI-era systems" },
  { term: "Data mesh", def: "A socio-technical approach where data ownership is distributed to domain teams publishing data as products, with federated governance and a self-serve platform — decentralization with guardrails.", category: "Data" },
  { term: "Slowly changing dimension", def: "How a data warehouse tracks attribute changes over time (SCD types): overwrite, keep full history, or keep current + previous. The billing-dispute happiness of next year depends on choosing well.", category: "Data" },
  { term: "Optimistic concurrency", def: "Assume no conflict, commit with a version check (ETag/If-Match or version column), and handle the rare conflict — cheaper than locking for low-contention writes.", category: "Data" },
  { term: "Pessimistic locking", def: "Take the lock before writing. Correct for high-contention hot rows, dangerous for distributed latency and deadlocks.", category: "Data" },
  { term: "Read amplification", def: "Extra reads caused by design (index depth, scatter-gather, per-row lookups). The N+1 query is read amplification's most common face.", category: "Data" },
  { term: "Write amplification", def: "When one logical write causes many physical writes (indexes, replication, LSM compaction). Costs disk lifetime and tail latency.", category: "Data" },
  { term: "Keyset pagination", def: "Anchoring the next page on the last-seen key (WHERE id > last) instead of an offset — stable under concurrent inserts, fast at depth.", category: "Data" },
  { term: "Snapshot isolation", def: "Readers see a consistent point-in-time version of the database without blocking writers — the default model in Postgres and most modern stores.", category: "Data" },
  { term: "Two-phase commit", def: "A coordinator prepares all participants, then commits — atomic across resources, but blocking under coordinator failure and deadly for latency. Sagas exist largely to avoid it.", category: "Data" },
  { term: "Change data capture", def: "Streaming row-level changes from a database's transaction log to downstream systems — replication as integration, without dual writes.", category: "Data" },
  { term: "Medallion architecture", def: "Lakehouse pipeline pattern: bronze (raw immutable) → silver (cleaned/conformed) → gold (serving aggregates), with quality contracts at each boundary.", category: "Data" },
  { term: "Time travel (tables)", def: "Querying a table as of a previous version/snapshot — a lakehouse table-format feature enabling reproducible analytics and easy rollback.", category: "Data" },
  { term: "Data contract", def: "An explicit, enforced agreement on a dataset's schema, semantics, quality and SLA — the governance unit that keeps analytics platforms from rotting.", category: "Data" },
  { term: "Chained failure", def: "When one component's slowness propagates through synchronous dependencies, turning a single fault into a system-wide latency collapse. Timeouts, breakers and bulkheads interrupt chains.", category: "Distributed systems" },
  { term: "Retry storm", def: "Amplified load caused by many clients retrying simultaneously — retries multiply traffic exactly when the system can least afford it. Jitter and retry budgets tame them.", category: "Distributed systems" },
  { term: "Hedged request", def: "Sending a duplicate request after a delay when the first is slow, taking the faster answer — a tail-latency tactic that trades capacity for p99.", category: "Distributed systems" },
  { term: "Temperature", def: "The sampling parameter controlling output randomness in generation. Lower = deterministic and reproducible (evals, extraction); higher = varied (brainstorms). An eval-stability decision, not a vibe.", category: "AI-era systems" },
  { term: "Embedding", def: "A dense numeric vector representing text/image meaning, such that similar inputs land close together in vector space — the atomic unit of semantic search and RAG.", category: "AI-era systems" },
  { term: "Agent loop", def: "The plan → act (tool call) → observe → re-plan cycle an agentic system runs. Architectural duties: step budgets, spend caps, traces, and confirmation gates on irreversible tools.", category: "AI-era systems" },
  { term: "GitOps", def: "Declaring desired system state in Git and reconciling it automatically — the deploy pipeline becomes a pull toward declared state.", category: "Delivery & ops" },
  { term: "Shadow deployment", def: "Serve real traffic to a new version without returning its responses to users — compare behavior against production to validate a rewrite before it carries risk.", category: "Delivery & ops" },
  { term: "Paved road", def: "The platform team's golden path: the supported, automated way to build and ship a service (scaffold, observability, security defaults). Make the easy road and the correct road the same road.", category: "Delivery & ops" },
  { term: "Internal developer platform", def: "The self-service product platform teams build — environment provisioning, deploy pipelines, golden paths. DORA 2025: the foundation AI-assisted delivery compounds on.", category: "Delivery & ops" },
  { term: "Burn rate", def: "How fast an error budget is being consumed relative to the window. Multi-window burn alerts (fast + slow) catch both sudden collapses and slow leaks.", category: "Delivery & ops" },
  { term: "Steady-state hypothesis", def: "The chaos-engineering statement of 'normal' — measurable signals that must hold during an experiment, with an abort condition if they don't.", category: "Delivery & ops" },
  { term: "Progressive delivery", def: "Releasing through stages of increasing exposure (canary → cohort → fleet) with automated gates on signals — deployment decoupled from risk.", category: "Delivery & ops" },
  { term: "Ephemeral environment", def: "A disposable per-change stack (provisioned on PR, destroyed on merge) that makes 'works in staging' mean 'works in this change's own copy' — cost-bounded by auto-expiry.", category: "Delivery & ops" },
  { term: "Hot / warm / cold standby", def: "Failover tiers: fully-scaled duplicate (hot, instant switch), running-but-idle (warm, minutes), or restore-from-backup (cold, hours). RTO/RPO requirements pick the tier.", category: "Delivery & ops" },
  { term: "Failure injection", def: "Deliberately introducing faults (latency, errors, instance kills) under controlled conditions — chaos engineering's mechanism, always paired with a steady-state hypothesis and abort condition.", category: "Delivery & ops" },
  { term: "DORA metrics", def: "The four delivery-performance keys: deployment frequency, lead time for changes, change failure rate, and time to restore. Measure them; they respond to architecture quality.", category: "Delivery & ops" },
  { term: "Platform engineering", def: "Building an internal developer platform — golden paths, self-service infra, paved-road guardrails — so product teams ship without queueing on ops. DORA 2025: the foundation AI gains compound on.", category: "Delivery & ops" },
  { term: "Context window", def: "How much text a model can consider at once — the budget your retrieval, history and instructions share. Design RAG around it: re-rank to few, high-value chunks instead of stuffing.", category: "AI-era systems" },
  { term: "Blast radius reduction", def: "Deliberate containment of compromise: least-privilege credentials, scoped tokens, bulkheaded permissions, short-lived secrets — so one leak is an incident, not a breach.", category: "Security" },
  { term: "Threat modeling", def: "Structured 'what can go wrong here' analysis (STRIDE-style) done per feature at design time — cheap findings, before code exists.", category: "Security" },
  { term: "Secret rotation", def: "Regularly replacing credentials so any leak has a bounded lifetime. Requires runtime injection (never baked images) and zero-downtime dual-credential windows.", category: "Security" },
  { term: "MCP (Model Context Protocol)", def: "An open standard for connecting AI applications to tools and data sources through typed servers — the emerging 'USB-C' layer for agentic integrations.", category: "AI-era systems" },
  { term: "Semantic cache", def: "Caching LLM responses by meaning (embedding similarity) as well as exact match — identical and near-duplicate questions stop re-billing inference.", category: "AI-era systems" },
  { term: "Guardrails", def: "Automated boundary checks around model outputs: schema validation, refusal policies, PII redaction, safety classifiers — applied at the boundary, monitored like any control.", category: "AI-era systems" },
  { term: "Golden dataset", def: "A curated set of real inputs with expected behaviors used to evaluate AI changes — the regression suite for behavior you cannot unit-test.", category: "AI-era systems" },
  { term: "Hallucination", def: "A model generating confident but unsupported content. Architectural mitigation is grounding: retrieval with citations, verification steps, and UX that shows evidence.", category: "AI-era systems" },
  { term: "Prompt injection", def: "Attacks that smuggle instructions into model context (documents, web pages, tool output) to hijack behavior. Defenses: treat retrieved content as data, privilege-separate tools, validate outputs.", category: "AI-era systems" },
  { term: "Chunking", def: "Splitting documents into retrieval units. Structural chunking (sections, tables) beats fixed character counts — retrieval quality is capped by chunk quality.", category: "AI-era systems" },
  { term: "ANN search", def: "Approximate nearest-neighbor search (HNSW, IVF): sub-linear similarity lookup that trades a quantifiable amount of recall for latency at scale.", category: "AI-era systems" },
  { term: "Inference cost", def: "The per-answer spend of a model feature (tokens × price × request count). A first-class architectural metric: cache, route by tier, budget per feature.", category: "AI-era systems" },
  { term: "Harness engineering", def: "Building the scaffolding around models — tools, budgets, verification, retries, evals — that turns raw model capability into reliable product behavior. DORA/InfoQ 2025's term for where AI value actually comes from.", category: "AI-era systems" },
  { term: "Re-ranking", def: "A second-stage model that scores retrieved candidates for relevance before generation — the cheapest large quality win in most RAG pipelines.", category: "AI-era systems" },
  { term: "State tiers", def: "The frontend discipline of placing state where it belongs: URL (shareable), server cache (remote truth), client store (session), local persistence (offline) — and knowing the sync rules between them.", category: "Frontend" },
  { term: "Optimistic UI", def: "Applying the expected result locally before the server confirms, rolling back on failure — pairs with idempotency keys and sync queues.", category: "Frontend" },
  { term: "Code splitting", def: "Shipping only the JavaScript a route needs, deferring the rest — the single highest-leverage bundle-budget tactic for SPAs.", category: "Frontend" },
  { term: "Service worker", def: "A programmable network proxy in the browser: cache strategies, offline fallbacks, background sync — the machinery under offline-first.", category: "Frontend" },
  { term: "RUM", def: "Real User Monitoring — performance telemetry from actual users in actual markets. Lab numbers miss the networks your users really have.", category: "Frontend" },
  { term: "INP", def: "Interaction to Next Paint — the Core Web Vitals responsiveness metric replacing FID: how quickly the UI reacts to user input across the whole session.", category: "Frontend" },
  { term: "Micro-frontend", def: "Independently developed/deployed UI fragments composed into one product. Route-level composition first; widget-level federation only with real organizational need.", category: "Frontend" },
];

/** v3.0 — the AI-age wing's vocabulary, imported from the Age of AI module and
 *  de-duplicated against the terms above at load time (a runtime guard against
 *  drift between the manifesto data and the glossary). */
import { AI_GLOSSARY_EXTRA } from "./aiage";

const GLOSSARY_AI_AGE: GlossaryTerm[] = (() => {
  const existing = new Set([...GLOSSARY_CORE, ...GLOSSARY_EXPANSION].map((t) => t.term.toLowerCase()));
  return AI_GLOSSARY_EXTRA
    .filter((t) => !existing.has(t.term.toLowerCase()))
    .map((t) => ({ term: t.term, def: t.def, category: "AI-era systems" as const }));
})();

/** v4.0 — the Field Ops wing's vocabulary, imported from the ops module and
 *  de-duplicated at load time (same runtime guard as the AI-age merge). */
import { OPS_GLOSSARY_EXTRA } from "./ops";

const GLOSSARY_OPS: GlossaryTerm[] = (() => {
  const existing = new Set([...GLOSSARY_CORE, ...GLOSSARY_EXPANSION, ...GLOSSARY_AI_AGE].map((t) => t.term.toLowerCase()));
  return OPS_GLOSSARY_EXTRA
    .filter((t) => !existing.has(t.term.toLowerCase()))
    .map((t) => ({ term: t.term, def: t.def, category: "Delivery & ops" as const }));
})();

export const GLOSSARY: GlossaryTerm[] = [...GLOSSARY_CORE, ...GLOSSARY_EXPANSION, ...GLOSSARY_AI_AGE, ...GLOSSARY_OPS];

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  "Principles", "Architecture", "Data", "Distributed systems", "Delivery & ops", "Security", "Frontend", "AI-era systems",
];
