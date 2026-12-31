/** Quality attributes ("the -ilities") — definitions, tactics (SEI-informed), measurable signals, and the tension web between them. */

export interface QualityAttribute {
  id: string;
  name: string;
  aka?: string;
  definition: string;
  tactics: string[];
  signal: string;   // how you know it is real (metric/fitness function)
}

/** Tension pairs: pushing attribute A hard usually costs attribute B. */
export interface QualityTension {
  a: string;
  b: string;
  note: string;
}

export const QUALITY_ATTRIBUTES: QualityAttribute[] = [
  { id:"performance", name:"Performance", definition:"Responsiveness under a defined workload: latency percentiles and throughput, measured at the user-visible seam.", tactics:["Set per-path latency budgets and enforce them in CI","Cache read paths; batch and parallelize where safe","Cut hops: fewer cross-service round trips, local reads for stale-tolerant data","Profile before optimizing — p99, not averages"], signal:"p50/p95/p99 from RUM + server tracing vs. budget per route" },
  { id:"scalability", name:"Scalability", aka:"elasticity", definition:"Ability to absorb more load by adding resources, without redesign — horizontally where possible.", tactics:["Stateless services with externalized state","Partition data by key (sharding) with a routing seam","Autoscale on demand signals (queue depth, concurrency)","Load-test at projected peak + growth margin"], signal:"Load test curve: cost per +10% traffic; no manual steps to add capacity" },
  { id:"availability", name:"Availability", definition:"Fraction of time the system responds correctly within its latency budget, expressed as nines and an error budget.", tactics:["Remove single points of failure; add redundancy where RTO demands","Graceful degradation: serve reduced function instead of nothing","Health checks wired to the platform; rehearsed failover","Progressive delivery with automatic rollback"], signal:"SLO burn rate; error budget consumed per window" },
  { id:"resilience", name:"Resilience", aka:"fault tolerance", definition:"Behavior under partial failure: contain, degrade, and recover without data loss or human heroics.", tactics:["Timeouts + bounded retries with backoff and jitter","Circuit breakers and bulkheads per dependency","Chaos experiments with steady-state hypotheses","Idempotent operations so retries are safe"], signal:"Game-day results: blast radius bounded, MTTR measured, no data loss" },
  { id:"security", name:"Security", definition:"Protection of data and capability against unauthorized access and tampering, across identity, transport and storage.", tactics:["Authenticate and authorize every request (zero trust)","Least-privilege credentials, secrets in a vault, rotation","Threat-model per feature; OWASP top-10 review in CI","Encrypt in transit and at rest; audit trails on sensitive ops"], signal:"Security review checklist green; dependency/secret scanning clean; pen-test findings trend" },
  { id:"privacy", name:"Privacy", definition:"Personal data handled with consent, minimization, and honest retention — by design, not by policy document.", tactics:["Collect the minimum; pseudonymize where purpose allows","Retention schedules enforced mechanically (TTL jobs)","Data-map per feature: what is stored, where, why","Per-tenant/user export and delete implemented and tested"], signal:"Data-map current; delete/export flows tested; consent audit trail" },
  { id:"modifiability", name:"Modifiability", aka:"maintainability / evolvability", definition:"Cost and risk of making a change — proportional to cohesion, boundary clarity and enforced dependency direction.", tactics:["Boundaries by bounded context with public APIs only","Dependency direction enforced by lint/CI fitness functions","Refactor under test: characterization tests before surgery","ADR log so the 'why' survives author turnover"], signal:"Time-to-ship a representative change; boundary lint clean; churn map stable" },
  { id:"testability", name:"Testability", definition:"How cheaply you can verify a behavior in isolation — a function of seams, not of test count.", tactics:["Ports & adapters so I/O is substitutable","Pure domain core with injected effects","Test doubles at ports, contract tests across them","Deterministic time/clock injection"], signal:"Domain tests run in-memory, no mocks of internals; flake rate near zero" },
  { id:"observability", name:"Observability", definition:"Ability to explain any production state from emitted telemetry — traces, metrics, logs — without redeploys or SSH.", tactics:["Structured logs with request/tenant correlation ids","Distributed tracing across every hop, sampled deliberately","RED/USE dashboards per service; SLOs as first-class panels","Emit business signals, not just infrastructure ones"], signal:"Median incident triage time; % of incidents diagnosed from telemetry alone" },
  { id:"usability", name:"Usability", definition:"Users reach their outcome with minimal confusion and error — including honest feedback during waits and failures.", tactics:["Design the error and loading states with the happy path","Latency budgets on interactive paths (feedback within 100ms)","Undo/confirmation for irreversible actions","Accessibility as a usability subset — labels, focus, contrast"], signal:"Task success rate in usability tests; support-ticket categories; a11y audit" },
  { id:"accessibility", name:"Accessibility", definition:"Equally usable by people with disabilities — semantics, keyboard operation, contrast, motion sensitivity.", tactics:["Semantic HTML/ARIA roles; keyboard-first navigation","Contrast and focus-visible styling from the design system","Respect reduced-motion preferences","Audit with automated tools plus manual screen-reader passes"], signal:"WCAG 2.2 AA audit pass; axe/CI checks clean" },
  { id:"portability", name:"Portability", definition:"Cost to run the same system on another platform, region or provider — a hedge priced in abstraction decisions.", tactics:["Containerize; keep config externalized","Wrap provider-specific services behind ports","Keep authoritative data in open formats","Price the exit in the ADR (what would moving cost?)"], signal:"Migration dry-run estimated in the ADR; % of code importing vendor SDKs directly" },
  { id:"deployability", name:"Deployability", aka:"release agility", definition:"Frequency, speed and risk of releasing — a system property, not a pipeline feature.", tactics:["Small, reversible changes; trunk-based development","Feature flags decouple deploy from release","Immutable artifacts built once, promoted through stages","Rollback rehearsed and measured (MTTR)"], signal:"DORA four keys: deployment frequency, lead time, change-failure rate, MTTR" },
  { id:"data-integrity", name:"Data Integrity", definition:"Data obeys its invariants no matter which path writes it — including failure paths, retries and concurrent writers.", tactics:["Invariants enforced in one place (aggregate/store), not scattered","Transactions scoped correctly; constraints in the database as backstop","Idempotency keys for retries; optimistic concurrency for conflicts","Reconciliation jobs that verify cross-system agreement"], signal:"Invariant-violation alerts at zero; reconciliation drift reports clean" },
  { id:"cost-efficiency", name:"Cost Efficiency", definition:"Value delivered per unit of spend — architecture decisions priced, tracked and reviewed like any quality attribute.", tactics:["Define the unit (per request/tenant/1k tokens) and track it from day one","Tag spend by feature/team; budgets with alarms per environment","Fix the top line item first: egress, chatty calls, idle clusters","Right-size from measured utilization, not peak fear"], signal:"Unit-cost trend per feature; no budget alarms firing unowned" },
  { id:"simplicity", name:"Simplicity", definition:"The absence of accidental complexity: the smallest structure that satisfies the real requirements, legible to the next engineer.", tactics:["Default to boring technology; adopt complexity with an ADR","Delete speculative abstraction when its consumer never arrives","Prefer vertical slices over speculative generality","Count concepts: if a diagram needs a legend of 20 boxes, split or merge"], signal:"Onboarding time-to-first-PR; 'why does this exist?' questions per design review" },
];

export const QUALITY_TENSIONS: QualityTension[] = [
  { a:"performance", b:"modifiability", note:"Hand-tuned fast paths (denormalized reads, inlined logic) resist change. Budget them to hot paths only." },
  { a:"consistency", b:"availability", note:"The CAP core: during partitions you choose blocking (CP) or staleness (AP). Make it per data type, not per product." },
  { a:"security", b:"usability", note:"Every extra auth step loses users. Shift friction to invisible controls (device trust, risk-based auth)." },
  { a:"scalability", b:"simplicity", note:"Sharding, queues and eventual consistency are complexity purchases — buy them when measured load demands." },
  { a:"cost-efficiency", b:"resilience", note:"Redundancy and multi-region are idle spend until they are not. Price the risk, choose explicitly." },
  { a:"deployability", b:"data-integrity", note:"Frequent schema changes risk invariant drift. Expand-migrate-contract keeps both." },
  { a:"observability", b:"privacy", note:"Deep logging of requests is a privacy liability. Log dimensions and hashes, not payloads." },
  { a:"portability", b:"performance", note:"Abstractions over provider services cost peak features (DynamoDB streams, managed ANN). Wrap only the seams that may move." },
  { a:"availability", b:"data-integrity", note:"Serving during partitioning can violate invariants (double charges). Know which invariants are non-negotiable." },
  { a:"simplicity", b:"testability", note:"Very simple designs may lack seams for testing; two extra ports buy most of the value without springing a framework." },
];

export function qualityById(id: string): QualityAttribute | undefined {
  return QUALITY_ATTRIBUTES.find((q) => q.id === id);
}
