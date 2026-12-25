import type { DomainEvent } from "../domain/events";
import type { Task } from "../domain/task";
import type { Instant, TaskId } from "../domain/ids";

/**
 * The four ports (main book Ch. 5.4, Appendix C.5).
 * The application core OWNS these interfaces; adapters implement them.
 * Every technology decision — persistence, time, identity, effects — is a
 * wiring choice made in the composition root, never a hard-coded dependency.
 */
export interface TaskRepository {
  /** Upsert an aggregate snapshot (API adapter maps to PUT, creates via POST). */
  save(task: Task): Promise<void>;
  findById(id: TaskId): Promise<Task | null>;
  findAll(): Promise<Task[]>;
  delete(id: TaskId): Promise<void>;
  /** Sandbox affordance: wipe all persisted tasks (portal Reset control). */
  clear(): Promise<void>;
}

export interface Clock {
  now(): Instant;
}

export interface IdGenerator {
  next(): string;
}

export interface EventPublisher {
  publish(event: DomainEvent): void;
}

/** Read projection for the ListTasks query (CQRS-lite, Ch. 5.6). */
export interface TaskSummary {
  readonly id: string;
  readonly title: string;
  readonly status: Task["statusValue"];
  readonly priority: string;
  readonly createdAt: Instant;
  readonly dueAt?: Instant;
}

export type StatusFilter = "all" | "todo" | "doing" | "done";
