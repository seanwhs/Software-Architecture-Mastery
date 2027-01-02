/** Architecture Field Guide — merged topic catalogue (core + extended + v2.0 mastery set + v3.0 AI-age set + v4.0 Field Ops set). */
import { CORE_TOPICS, type Topic, type Lang } from "./topics-core";
import { EXTENDED_TOPICS } from "./topics-extended";
import { MASTERY_TOPICS } from "./topics-mastery";
import { AI_AGE_TOPICS } from "./topics-ai";
import { OPS_TOPICS } from "./topics-ops";

export type { Topic, Lang };

export const TOPICS: Topic[] = [...CORE_TOPICS, ...EXTENDED_TOPICS, ...MASTERY_TOPICS, ...AI_AGE_TOPICS, ...OPS_TOPICS];

export const LANGS: Lang[] = ["Python", "JavaScript", "C++", "Java"];

export const TOPIC_GROUPS = ["All", ...Array.from(new Set(TOPICS.map((t) => t.group)))];

export function topicById(id: string): Topic | undefined {
  return TOPICS.find((t) => t.id === id);
}

/** Message paths for the animated walkthroughs (kind → stage labels). */
export const TOPIC_FLOWS: Record<string, string[]> = {
  "event-driven": ["Order API", "Event broker", "Inventory", "Email"],
  cqrs: ["Command", "Write model", "Event log", "Read projection"],
  microservices: ["Web client", "Order service", "Payment service", "Inventory service"],
  "cloud-native": ["Source + tests", "Build image", "Deploy safely", "Observe + recover"],
  sagas: ["Order saga", "Reserve stock", "Authorize payment", "Compensate / confirm"],
  outbox: ["Domain write", "Outbox row", "Relay", "Broker"],
  "deployment-strategies": ["Build once", "Canary 5%", "Gate on SLOs", "Promote 100%"],
  "data-consistency": ["Write to primary", "Replicate", "Quorum ack", "Replica reads"],
  sharding: ["Request + key", "Router / directory", "Shard N", "Scatter-gather guard"],
  "rag-architecture": ["Question", "Hybrid retrieval", "Re-rank top-k", "Grounded answer + citation"],
  "llm-gateway": ["Feature request", "AI gateway policy", "Route / cache / meter", "Model provider"],
  "cell-based": ["Edge router", "Cell directory", "Cell N (full stack)", "Failover cell"],
  "agent-governance": ["Model proposes", "Policy verifies", "Human approves", "Pipeline executes", "Ledger records"],
  "prompt-injection-defence": ["Adversarial input", "Instruction/data split", "Scoped tools + policy", "Grounded, audited answer"],
  "context-engineering": ["Assemble sources", "Budget check", "Compact + clear", "Focused context"],
  "spec-driven-development": ["Constitution", "Spec + verification", "Plan + tasks", "Generate + gate"],
  "mcp-tool-protocols": ["Agent request", "Allowlisted registry", "Typed tool call", "Scoped result + ledger"],
  "semantic-caching": ["Question", "Embed + lookup", "Freshness check", "Hit or grounded answer"],
  "llm-supply-chain": ["AI artifact arrives", "SBOM + provenance", "Pin + quarantine", "Verified into registry"],
  "ai-cost-architecture": ["Request", "Budget check", "Route + cache", "Meter + alarm"],
};
