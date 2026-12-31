/** Outage & decision case studies — fictional companies, realistic failure mechanics. Each maps to course modules and field-guide topics. */

export interface CaseStudy {
  id: string;
  title: string;
  company: string;
  sector: string;
  modules: string[];
  topics: string[]; // architecture topic ids
  severity: "SEV-1" | "SEV-2" | "SEV-3";
  duration: string;
  summary: string;
  narrative: string[];
  timeline: Array<{ t: string; event: string }>;
  wentWrong: string[];
  savedThem: string[];
  questions: string[];
  lesson: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "helpful-helper",
    title: "The Helpful Helper",
    company: "Northwind Ledger",
    sector: "Fintech — invoicing SaaS",
    modules: ["M1"],
    topics: ["kiss", "yagni", "solid", "patterns"],
    severity: "SEV-2",
    duration: "6 hours degraded",
    summary: "A well-meaning abstraction layer added 'flexibility' nobody used — until an innocuous schema change had to be updated in nine places.",
    narrative: [
      "Northwind's billing team had a clean invoicing module. A new architect, arriving with a mandate to 'prepare for scale', introduced an InvoiceGenerationStrategy abstraction with a factory, a registry and per-tenant strategy resolution — because 'someday tenants might want custom invoice formats'.",
      "For eight months, every tenant used exactly one strategy: the default. The abstraction grew adapters, config schema and tests that existed only to exercise the abstraction itself. Nothing user-visible shipped in that time.",
      "Then a routine VAT field was added to invoices. The default path took one line; the abstraction demanded the field be threaded through the factory, the registry, two adapter classes, a strategy interface and its four test doubles. One adapter was missed. Invoices for a single enterprise tenant rendered without VAT for six hours until finance noticed.",
    ],
    timeline: [
      { t: "Day 0, 09:12", event: "VAT field change merged: default path + abstraction plumbing" },
      { t: "10:40", event: "CI green — the missed adapter was only exercised by an integration test marked 'slow', skipped on the release branch" },
      { t: "12:03", event: "Deploy to production; enterprise tenant invoices render without VAT" },
      { t: "17:45", event: "Finance reports mismatches; incident opened" },
      { t: "18:20", event: "Root cause found in the unused XML strategy adapter" },
      { t: "19:30", event: "Fix + delete the registry; invoices regenerate" },
    ],
    wentWrong: [
      "Speculative abstraction (YAGNI violation) with zero current consumers",
      "The 'flexible' path was less tested than the simple path — complexity inverted the safety story",
      "Slow integration tests skippable per-branch meant the abstraction's only real coverage never ran",
      "Nobody could name the cost of the abstraction: nine files for one field",
    ],
    savedThem: [
      "Invoice regeneration was idempotent — re-rendering after the fix healed the data without manual edits",
      "A module boundary kept the damage inside billing; no other service stored rendered invoices",
      "The postmortem explicitly measured abstraction cost, changing review norms",
    ],
    questions: [
      "What evidence would have justified this abstraction? Draft the 'smallest complete' alternative.",
      "How would a boundaries lint or an architecture test have caught the missed adapter?",
      "Design the review checklist item that flags abstraction-without-consumers.",
    ],
    lesson: "Flexibility must be bought by demonstrated need. Every speculative indirection is a tax on every future change — including the innocent ones.",
  },
  {
    id: "boundary-breach",
    title: "The Boundary Breach",
    company: "Cobalt Retail",
    sector: "E-commerce",
    modules: ["M2", "M3"],
    topics: ["cqrs", "ddd", "modular-monolith", "testing-strategy"],
    severity: "SEV-2",
    duration: "2 days of wrong analytics",
    summary: "The frontend reached into the domain's internal state representation to 'just read one field' — and the refactor that followed silently broke the analytics pipeline.",
    narrative: [
      "Cobalt's storefront displayed stock status. The component needed one field, `availableUnits`, so it imported the store's internal aggregate shape instead of going through the view model — 'just this once'.",
      "The import was flagged in review and waved through: it compiled, tests passed, and the ship date was close. Three more components copied the pattern. A quarter later, the domain team refactored the aggregate to a projection-based read model (a CQRS migration) and kept every use-case test green.",
      "The storefront silently read `undefined` for the field. Rather than crash, the UI showed a stale fallback — and the analytics events derived from the value recorded zeros. Two days of misforecasting followed before the discrepancy was traced to the boundary breach.",
    ],
    timeline: [
      { t: "Q1", event: "First internal-shape import ships under deadline pressure" },
      { t: "Q1 + 2w", event: "Three components copy the pattern; lint rule proposed, deferred" },
      { t: "Q3", event: "Domain refactor to CQRS read model; all use-case tests green" },
      { t: "Q3 + 1d", event: "Storefront stock display falls back silently; analytics record zeros" },
      { t: "Q3 + 2d", event: "Forecast discrepancy noticed; traced to boundary breach" },
      { t: "Q3 + 3d", event: "eslint-plugin-boundaries adopted in CI; imports fixed" },
    ],
    wentWrong: [
      "Boundary rule was social convention, not a mechanical check",
      "Silent fallback behavior masked the breakage instead of surfacing it",
      "Analytics built on a leaked internal representation coupled two teams invisibly",
    ],
    savedThem: [
      "The CQRS refactor kept use-case tests green, narrowing the search to presentation-layer consumers",
      "A discrepancy monitor on forecast-vs-actuals caught the drift within days",
      "The fix shipped with a lint rule making the class of bug impossible",
    ],
    questions: [
      "Which fitness function would have made the import fail CI on day one?",
      "When is a silent fallback defensible? Draft the alerting rule that must accompany one.",
      "Map the coupling: who else would have broken when the aggregate changed?",
    ],
    lesson: "A boundary that isn't mechanically enforced is a suggestion. Silent degradation needs a louder witness than the UI.",
  },
  {
    id: "leaky-adapter",
    title: "The Leaky Adapter",
    company: "Meridian Health",
    sector: "Healthcare scheduling",
    modules: ["M3"],
    topics: ["ddd", "testing-strategy", "api-design"],
    severity: "SEV-1",
    duration: "4 hours outage",
    summary: "An ORM dependency leaked from the persistence adapter into the domain ring, so a driver upgrade broke domain logic in production.",
    narrative: [
      "Meridian's scheduling domain used a clean hexagonal layout on paper. In practice, the `Appointment` aggregate returned ORM entity objects from its repository port — the port's signature promised domain types, but the adapter's entities carried lazy-loading proxies that callers learned to rely on.",
      "A routine driver upgrade changed lazy-load semantics. Aggregate methods that worked by side effect (accessing a proxy inside a transaction) now threw outside one. Every booking attempt failed.",
      "Because the domain tests used in-memory fakes (no proxies), the suite was green. The contract tests between port and adapter existed but only covered the happy-path shape, not transaction semantics.",
    ],
    timeline: [
      { t: "09:00", event: "Database driver upgrade deployed with the Tuesday release" },
      { t: "09:14", event: "Booking conversion rate drops to zero; alerts on 5xx" },
      { t: "09:30", event: "Rollback initiated; CI suite was fully green, deepening confusion" },
      { t: "10:10", event: "Stack traces show proxy initialization outside session — leak identified" },
      { t: "12:30", event: "Adapter returns detached domain objects; contract tests extended" },
      { t: "14:40", event: "Fix verified against a transaction-scoped contract test; redeploy" },
    ],
    wentWrong: [
      "Port signatures lied: ORM entities masqueraded as domain objects",
      "Test doubles encoded the adapter's convenience (lazy proxies), not the contract",
      "Contract suite omitted transaction/lifecycle semantics — the part that actually broke",
    ],
    savedThem: [
      "Fast rollback path (blue-green) cut the outage to minutes per attempt",
      "The hexagonal seams made the fix local: one adapter, zero domain changes",
      "Postmortem added lifecycle semantics to the port contract tests",
    ],
    questions: [
      "Write the port contract test that would have caught proxy leakage.",
      "How do you keep test doubles honest when the real adapter evolves? (Hint: consumer-driven contracts.)",
      "Which lint/architecture rule detects ORM imports in the domain ring?",
    ],
    lesson: "An adapter leaks when its types escape the seam. Ports must be typed in domain vocabulary, and contracts must cover lifecycle, not just shape.",
  },
  {
    id: "premature-cache",
    title: "The Premature Cache",
    company: "Volt Mobility",
    sector: "Ride-hailing",
    modules: ["M4"],
    topics: ["caching-strategies", "data-consistency", "observability", "slos"],
    severity: "SEV-2",
    duration: "90 minutes wrong fares",
    summary: "A cache added 'for performance' before measuring the read path served stale surge prices during peak demand.",
    narrative: [
      "Volt's pricing service took 40ms per quote. A team added a Redis cache in front, no TTL, invalidated only on explicit price update — 'prices only change when we change them'.",
      "Except they changed by zone continuously: the surge model wrote through a different service. The cache only knew about the manual admin path. During Friday peak, riders in three zones received prices computed from a midday snapshot — some double the correct surge.",
      "Worse, the cache had a 98% hit rate, so dashboards looked fantastic while origin freshness was terrible. Nobody had defined the staleness budget; nobody instrumented it.",
    ],
    timeline: [
      { t: "Tue", event: "Cache ships: no TTL, invalidation wired only to admin price updates" },
      { t: "Fri 17:40", event: "Surge model updates zone multipliers (its own write path)" },
      { t: "17:41", event: "Cached quotes serve stale multipliers; hit ratio 98%, all green" },
      { t: "18:05", event: "Support tickets: 'double fare at pickup' from three zones" },
      { t: "18:25", event: "Pricing team correlates zones with cache keys; flushes cache" },
      { t: "19:10", event: "TTL + zone-version keys ship; freshness SLO defined" },
    ],
    wentWrong: [
      "Invalidation coupled to one write path while another existed",
      "No staleness budget — 'fresh enough' was never defined",
      "Hit-rate dashboards measured efficiency, not correctness",
    ],
    savedThem: [
      "Zone-version key scheme (price:z:{zone}:v{version}) made the next invalidation trivial",
      "The incident created a freshness SLI: % of quotes younger than 30s",
      "Cache flush was a one-command rollback — the fix path was rehearsed",
    ],
    questions: [
      "Define the staleness budget for surge pricing. What TTL and key scheme implement it?",
      "Which metric would have caught this within a minute? (Hint: origin-write vs cache-version lag.)",
      "When is 'no TTL' actually safe? Write the invariant that must hold.",
    ],
    lesson: "A cache is a consistency decision before it is a performance decision. Instrument freshness, not just hit rate.",
  },
  {
    id: "drifting-architecture",
    title: "The Drifting Architecture",
    company: "Atlas Freight",
    sector: "Logistics",
    modules: ["M5"],
    topics: ["adr", "testing-strategy", "documentation"],
    severity: "SEV-3",
    duration: "Cumulative — 18 months",
    summary: "With no decision records or fitness functions, the 'layered' system accreted shortcuts until a two-week feature took six months.",
    narrative: [
      "Atlas's tracking platform was a textbook layered monolith in 2023. The architecture doc was a PDF from the kickoff, untouched since. Decisions lived in Slack and in veterans' heads.",
      "Each quarterly 'quick fix' crossed a layer: the UI queried the reporting schema directly; a scheduled job wrote to the operations table; a new module imported the legacy pricing helper 'temporarily'. Nothing failed. Velocity simply decayed.",
      "A 'small' feature — per-customer delivery windows — required touching fourteen modules across four layers, because every consumer had coupled to the shipment table's shape. The estimate went from two weeks to six months, and the CTO commissioned the first architecture review in three years.",
    ],
    timeline: [
      { t: "2023 Q2", event: "Kickoff PDF architecture doc; no ADRs, no fitness functions" },
      { t: "2023 Q4", event: "First cross-layer shortcut ships (UI → reporting schema)" },
      { t: "2024 Q2", event: "Job writes to ops table; module imports legacy pricing helper" },
      { t: "2024 Q4", event: "Delivery-windows feature estimated 2 weeks, now touches 14 modules" },
      { t: "2025 Q1", event: "Architecture review; ADR practice + boundary lints introduced" },
      { t: "2025 Q2", event: "Fitness functions in CI; lead time recovers over two quarters" },
    ],
    wentWrong: [
      "Architecture existed only as an artifact, not as enforced rules",
      "Decisions were unrecorded, so no one could distinguish 'rule' from 'habit'",
      "No metric detected velocity decay until a feature made it undeniable",
    ],
    savedThem: [
      "The review didn't rewrite history — it wrote ADRs forward and linted boundaries",
      "DORA metrics (lead time, change failure rate) made drift measurable",
      "One fitness function per quarter kept the program alive after the initial enthusiasm",
    ],
    questions: [
      "Write three fitness functions that would have caught each 2024 shortcut.",
      "What belongs in a lightweight ADR practice for a team of eight?",
      "How do you restart architecture governance without triggering a rewrite project?",
    ],
    lesson: "Architecture drifts by default. Record decisions, encode rules as tests, and measure delivery health — or the design erodes one 'temporary' exception at a time.",
  },
  {
    id: "retry-storm",
    title: "The Retry Storm",
    company: "Skylane Air",
    sector: "Travel — booking platform",
    modules: ["M4", "M5"],
    topics: ["resilience", "backpressure", "slos", "chaos-engineering"],
    severity: "SEV-1",
    duration: "3 hours, self-amplifying",
    summary: "A dependency hiccup met infinite client retries with no jitter — and the retry traffic alone kept the outage alive.",
    narrative: [
      "Skylane's booking flow called a partner fare service with a 30s timeout and unlimited retries from every layer: gateway, service and client SDK each retried independently — a 27× amplification at worst.",
      "When the partner had a 90-second brownout, all three layers retried in synchronized waves (no jitter). By the time the partner recovered, the retry volume alone exceeded its capacity 10×, so it fell over again. The brownout became a three-hour outage.",
      "Recovery only happened after ops cut the retry policy live and shed load with a queue and 429s. The postmortem's headline: 'our resilience pattern was the outage'.",
    ],
    timeline: [
      { t: "14:02", event: "Partner fare service brownout begins (90s)" },
      { t: "14:02", event: "Three independent retry layers amplify: up to 27× request volume" },
      { t: "14:04", event: "Partner recovers — and is crushed by synchronized retry waves" },
      { t: "15:30", event: "Booking SLO breach; user-facing errors spike" },
      { t: "16:10", event: "Retry budgets slashed live; load shedding with 429 enabled" },
      { t: "17:15", event: "Partner stabilizes; traffic ramps over 20 minutes" },
    ],
    wentWrong: [
      "Retries at every layer without coordination or budget",
      "No jitter — synchronized waves amplified the failure",
      "Timeouts (30s) far exceeded the dependency's real p99",
      "No load shedding: the system accepted work it could not deliver",
    ],
    savedThem: [
      "Configurable retry policy meant mitigation was a config change, not a deploy",
      "A queue between gateway and booking absorbed and smoothed the burst",
      "The chaos program later reproduced the storm in staging within a week",
    ],
    questions: [
      "Compute the amplification: 3 layers × N retries each. What single retry owner would you choose?",
      "Design the retry budget: what fraction of requests may retry, and how is it enforced?",
      "Which SLO burn alert would have paged at 14:05 instead of 15:30?",
    ],
    lesson: "Retries are load. Budget them, jitter them, own them in one place — and always be able to shed load faster than you can retry.",
  },
  {
    id: "outbox-dual-write",
    title: "The Dual-Write Divide",
    company: "Harbor Payments",
    sector: "Payments",
    modules: ["M4"],
    topics: ["outbox", "idempotency", "event-driven", "sagas"],
    severity: "SEV-1",
    duration: "Silent for 36 hours",
    summary: "Saving to the database and publishing to the broker as 'one operation' lost money-critical events whenever the broker flaked — and nobody noticed for a day and a half.",
    narrative: [
      "Harbor's ledger wrote the transaction row, then published a `PaymentCaptured` event to the message broker — two systems, one code path, no transaction spanning both. The comment claimed atomicity. The database disagreed.",
      "During a broker outage window, 41 commits succeeded while their publishes failed. Downstream services (receipts, fraud scoring, settlement) never learned about those payments. Receipts went unsent; settlement reconciled short by exactly those amounts.",
      "Detection took 36 hours — a merchant called about a missing receipt. The fix: transactional outbox with a relay, idempotent consumers, and a reconciliation job that compares ledger rows to broker deliveries every five minutes.",
    ],
    timeline: [
      { t: "Mon 03:10", event: "Broker network flake begins; publishes fail while commits succeed" },
      { t: "Mon 03:40", event: "41 payment rows committed without their events" },
      { t: "Mon 09:00", event: "Dashboards green (writes healthy, publish metrics unmonitored)" },
      { t: "Tue 21:00", event: "Merchant reports missing receipt; reconciliation gap found" },
      { t: "Wed 01:30", event: "Replay from ledger; outbox pattern scheduled" },
      { t: "Wed 12:00", event: "Outbox + idempotent consumers + 5-minute reconciliation ship" },
    ],
    wentWrong: [
      "Dual write presented as atomic when it was two independent I/O calls",
      "Publish failures were logged, never alerted or reconciled",
      "Consumers assumed exactly-once semantics the transport never promised",
    ],
    savedThem: [
      "The ledger row was the source of truth — everything lost was replayable from it",
      "Reconciliation (ledger vs broker) turned silent loss into a measurable gap",
      "Outbox made 'event exists' part of the same transaction, permanently closing the window",
    ],
    questions: [
      "Where else does this codebase dual-write? Write the audit query.",
      "Design the reconciliation job: cadence, tolerance, alert threshold.",
      "Why do consumers still need idempotency after the outbox fix?",
    ],
    lesson: "Two systems never commit atomically by calling them in sequence. Put the fact in the transaction (outbox), deliver at-least-once, dedupe on consume, and reconcile.",
  },
  {
    id: "shard-hotspot",
    title: "The Shard Hotspot",
    company: "Pulsewire",
    sector: "Social streaming",
    modules: ["M4"],
    topics: ["sharding", "data-consistency", "caching-strategies", "observability"],
    severity: "SEV-2",
    duration: "60 minutes brownout",
    summary: "Hashing by creator ID gave celebrity accounts a private bottleneck — one shard ran hot while nine idled.",
    narrative: [
      "Pulsewire sharded its timeline store by `hash(creatorId) % 10`. Even distribution was verified at launch with uniform test data. Real creators are not uniform: one account with 40M followers landed on shard 3.",
      "Every fan-out write and every timeline read for that creator hit shard 3. During a live event, shard 3 saturated its I/O while shards 5–9 showed 8% utilization. Reads p99'd at 4s; the SLO dashboard for the 'average shard' looked healthy.",
      "The fix was not resharding (a two-month project) but a per-creator cache with single-flight, plus a directory-based routing table to allow future rebalancing without client changes.",
    ],
    timeline: [
      { t: "Launch", event: "10 shards, hash(creatorId) % 10; uniform-load test passes" },
      { t: "Month 3", event: "Celebrity account (40M followers) lands on shard 3" },
      { t: "Live event 19:00", event: "Fan-out storm; shard 3 I/O saturates, others idle" },
      { t: "19:12", event: "Timeline reads p99 4s; client timeouts begin" },
      { t: "19:35", event: "Per-creator cache + single-flight deployed to absorb read storm" },
      { t: "20:00", event: "Routing directory planned for Q3 resharding" },
    ],
    wentWrong: [
      "Partition key chosen for uniformity of the hash, not the skew of the data",
      "Aggregate dashboards hid per-shard saturation",
      "No resharding story: the fix had to route around the design",
    ],
    savedThem: [
      "Single-flight caching absorbed the read amplification within minutes",
      "Per-shard dashboards (USE metrics) localized the hotspot immediately",
      "Idempotent fan-out made the cache transparent to correctness",
    ],
    questions: [
      "Sketch two schemes that survive skewed creators (directory + hot-key cache; composite keys).",
      "Which alert — on which metric — pages at 19:05 instead of 19:12?",
      "What is the resharding plan's migration checklist? (dual-write, backfill, cutover, verify)",
    ],
    lesson: "Shard keys must be chosen against the data's real distribution, not its hash. Per-partition observability is not optional.",
  },
];
