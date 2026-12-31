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
];
