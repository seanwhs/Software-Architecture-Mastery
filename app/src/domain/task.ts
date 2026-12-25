import { TaskId, type Instant } from "./ids";
import { assertDueAfter } from "./ids";
import type { DomainError, TaskStatus } from "./errors";
import { InvalidTransitionError } from "./errors";
import type { Priority } from "./priority";
import { TaskPriority } from "./priority";
import { TaskTitle } from "./task-title";

/** The ports-facing shape of a Task: plain data, validated at rehydration. */
export interface TaskSnapshot {
  readonly id: string;
  readonly title: string;
  readonly priority: Priority;
  readonly status: TaskStatus;
  readonly createdAt: Instant;
  readonly updatedAt: Instant;
  readonly dueAt?: Instant;
  readonly completedAt?: Instant;
}

export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

/**
 * Task — the aggregate root (main book Ch. 5.3).
 * The state machine IS the domain: transitions are methods, invalid moves are
 * refused as behaviour, and every mutation produces a new immutable snapshot.
 * Nothing in this file imports transport, storage or the DOM.
 */
export class Task {
  private constructor(
    readonly id: TaskId,
    private readonly title: TaskTitle,
    private readonly priority: TaskPriority,
    private readonly status: TaskStatus,
    private readonly createdAt: Instant,
    private readonly updatedAt: Instant,
    private readonly dueAt?: Instant,
    private readonly completedAt?: Instant,
  ) {}

  /** Create a new task in `todo`. The first state on every lifecycle. */
  static openNew(
    id: TaskId,
    title: TaskTitle,
    priority: TaskPriority,
    now: Instant,
    dueAt?: Instant,
  ): Task {
    if (dueAt !== undefined) assertDueAfter(dueAt, now);
    return new Task(id, title, priority, "todo", now, now, dueAt);
  }

  /** Rehydrate from a persisted snapshot; validation runs again here. */
  static fromSnapshot(s: TaskSnapshot): Task {
    return new Task(
      TaskId.from(s.id),
      TaskTitle.from(s.title),
      TaskPriority.from(s.priority),
      s.status,
      s.createdAt,
      s.updatedAt,
      s.dueAt,
      s.completedAt,
    );
  }

  start(clockNow: Instant): Result<Task, DomainError> {
    if (this.status !== "todo") {
      return err(new InvalidTransitionError(this.status, "doing"));
    }
    return ok(
      new Task(this.id, this.title, this.priority, "doing", this.createdAt, clockNow, this.dueAt),
    );
  }

  complete(clockNow: Instant): Result<Task, DomainError> {
    if (this.status !== "doing") {
      return err(new InvalidTransitionError(this.status, "done"));
    }
    return ok(
      new Task(
        this.id,
        this.title,
        this.priority,
        "done",
        this.createdAt,
        clockNow,
        this.dueAt,
        clockNow,
      ),
    );
  }

  reopen(clockNow: Instant): Result<Task, DomainError> {
    if (this.status !== "done") {
      return err(new InvalidTransitionError(this.status, "todo"));
    }
    return ok(
      new Task(this.id, this.title, this.priority, "todo", this.createdAt, clockNow, this.dueAt),
    );
  }

  /** The only path out of `done` back to a workable state (Appendix C.1). */
  get statusValue(): TaskStatus {
    return this.status;
  }
  get titleValue(): string {
    return this.title.value;
  }
  get priorityValue(): Priority {
    return this.priority.value;
  }
  get prioritySort(): number {
    return this.priority.sortWeight;
  }
  get created(): Instant {
    return this.createdAt;
  }
  get due(): Instant | undefined {
    return this.dueAt;
  }
  get completed(): Instant | undefined {
    return this.completedAt;
  }

  toSnapshot(): TaskSnapshot {
    return {
      id: this.id.value,
      title: this.title.value,
      priority: this.priority.value,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      ...(this.dueAt !== undefined ? { dueAt: this.dueAt } : {}),
      ...(this.completedAt !== undefined ? { completedAt: this.completedAt } : {}),
    };
  }
}
