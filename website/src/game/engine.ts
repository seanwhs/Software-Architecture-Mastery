/**
 * StackTown scoring engine — PURE (no DOM/three imports) so it can be unit-
 * checked in Node (checks/check-simulation.mjs) and reused by the 3D scene.
 *
 * All numbers are illustrative modeling parameters for teaching (master prompt:
 * "sample data — no policy advice or unverified claims about real agencies").
 * Formulas are deliberately simple and deterministic: same placements ⇒ same score.
 */

export type NodeKind = "cdn" | "gateway" | "service" | "cache" | "queue" | "database" | "replica";

export const NODE_META: Record<NodeKind, { label: string; cost: number; color: string }> = {
  cdn: { label: "CDN", cost: 1, color: "#4e9d8f" },
  gateway: { label: "Gateway", cost: 1, color: "#15857a" },
  service: { label: "Service", cost: 2, color: "#2a9d8f" },
  cache: { label: "Cache", cost: 2, color: "#e9c46a" },
  queue: { label: "Queue", cost: 1, color: "#8aa099" },
  database: { label: "Database", cost: 3, color: "#b3564d" },
  replica: { label: "Read replica", cost: 2, color: "#d4875a" },
};

export interface Placement {
  id: string;
  kind: NodeKind;
  col: number; // 0..4
  row: number; // 0..4
}

export type Traffic = "spiky-reads" | "heavy-queries" | "failover";

export interface Scenario {
  id: string;
  name: string;
  description: string;
  budget: number;
  slo: { p95: number; availability: number }; // ms, percent
  traffic: Traffic;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "launch-day",
    name: "Launch Day",
    description: "Spiky reads from the announcement post. Serve the product page fast and cheap.",
    budget: 10,
    slo: { p95: 120, availability: 99.5 },
    traffic: "spiky-reads",
  },
  {
    id: "report-rush",
    name: "Report Rush",
    description: "Heavy aggregate queries at 9:00. The origin is fragile — cache it.",
    budget: 12,
    slo: { p95: 100, availability: 99.5 },
    traffic: "heavy-queries",
  },
  {
    id: "region-outage",
    name: "Region Outage",
    description: "One zone goes dark mid-morning. Reads must keep working.",
    budget: 12,
    slo: { p95: 150, availability: 99.7 },
    traffic: "failover",
  },
];

export interface Evaluation {
  p95: number;
  availability: number;
  spent: number;
  remaining: number;
  withinBudget: boolean;
  passed: boolean;
  messages: string[];
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The one scoring function. Deterministic and side-effect free. */
export function evaluate(scenario: Scenario, placements: Placement[]): Evaluation {
  const count = (k: NodeKind) => placements.filter((p) => p.kind === k).length;
  const messages: string[] = [];
  const n = {
    cdn: count("cdn"), gateway: count("gateway"), service: count("service"),
    cache: count("cache"), queue: count("queue"), database: count("database"),
    replica: count("replica"),
  };

  const spent = placements.reduce((sum, p) => sum + NODE_META[p.kind].cost, 0);
  const remaining = scenario.budget - spent;
  const withinBudget = remaining >= 0;
  if (!withinBudget) messages.push(`Over budget by ${-remaining} points — overspend is a fail.`);

  if (n.gateway === 0 || n.service === 0 || n.database === 0) {
    return {
      p95: Infinity, availability: 0, spent, remaining, withinBudget, passed: false,
      messages: ["A request path needs at least one Gateway, one Service and one Database.", ...messages],
    };
  }

  // Latency: hop contributions, each tier amortised across its node count.
  const edge = n.cdn > 0 ? 10 : 25;              // static offload at the edge
  const gateway = clamp(30 / n.gateway, 8, 40);  // queueing at the front door
  const processing = clamp(70 / n.service, 25, 110);
  const dbLatency = clamp(40 / (n.database + n.replica), 12, 45);
  let p95 = edge + gateway + processing;
  if (n.cache > 0) p95 += 12 + 0.3 * dbLatency;  // most reads hit the cache
  else p95 += dbLatency;                          // every read hits the store
  if (scenario.traffic === "spiky-reads" && n.queue === 0) {
    p95 += 20;
    messages.push("Bursty reads with no queue: spikes hit the web tier directly (+20 ms).");
  }
  if (scenario.traffic === "heavy-queries" && n.cache === 0) {
    p95 += 25;
    messages.push("Heavy queries with no cache: every report rebuilds at origin (+25 ms).");
  }
  if (scenario.traffic === "failover" && n.replica === 0) {
    p95 += 30;
    messages.push("No read replica: failover reads traverse the stricken zone (+30 ms).");
  }
  p95 = Math.round(p95);

  // Availability: redundancy and single points of failure.
  let availability = 99.0;
  if (n.gateway >= 2) { availability += 0.3; } else messages.push("Single gateway: it is a single point of failure.");
  if (n.service >= 2) { availability += 0.3; } else messages.push("Single service node: one crash degrades the path.");
  if (n.database >= 1 && n.replica >= 1) { availability += 0.35; } else messages.push("No read replica: database loss takes reads down.");
  if (n.database >= 2) { availability += 0.1; }
  availability = Math.round(availability * 100) / 100;

  const passed = withinBudget && p95 <= scenario.slo.p95 && availability >= scenario.slo.availability;
  if (passed) messages.unshift("SLO met within budget — the review panel approves.");
  else if (p95 > scenario.slo.p95) messages.unshift(`p95 ${p95} ms misses the ${scenario.slo.p95} ms target.`);
  else if (availability < scenario.slo.availability) messages.unshift(`Availability ${availability}% misses the ${scenario.slo.availability}% target.`);

  return { p95, availability, spent, remaining, withinBudget, passed, messages };
}

export const GRID_SIZE = 5;
