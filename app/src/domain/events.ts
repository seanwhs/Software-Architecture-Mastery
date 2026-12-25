import type { Instant, TaskId } from "./ids";

/**
 * Domain events (Appendix C.2): facts that happened in the business domain.
 * They are published through the EventPublisher port by use cases — the
 * creating code depends on "the fact", never on each consumer.
 */
export type DomainEventType =
  | "TaskCreated"
  | "TaskStarted"
  | "TaskCompleted"
  | "TaskReopened";

export interface DomainEvent {
  readonly type: DomainEventType;
  readonly taskId: string;
  readonly at: Instant;
}

export function taskCreated(taskId: TaskId, at: Instant): DomainEvent {
  return { type: "TaskCreated", taskId: taskId.value, at };
}

export function taskStarted(taskId: TaskId, at: Instant): DomainEvent {
  return { type: "TaskStarted", taskId: taskId.value, at };
}

export function taskCompleted(taskId: TaskId, at: Instant): DomainEvent {
  return { type: "TaskCompleted", taskId: taskId.value, at };
}

export function taskReopened(taskId: TaskId, at: Instant): DomainEvent {
  return { type: "TaskReopened", taskId: taskId.value, at };
}
