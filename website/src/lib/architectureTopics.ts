/** Architecture Field Guide — merged topic catalogue (core + extended + v2.0 mastery set). */
import { CORE_TOPICS, type Topic, type Lang } from "./topics-core";
import { EXTENDED_TOPICS } from "./topics-extended";
import { MASTERY_TOPICS } from "./topics-mastery";

export type { Topic, Lang };

export const TOPICS: Topic[] = [...CORE_TOPICS, ...EXTENDED_TOPICS, ...MASTERY_TOPICS];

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
};
