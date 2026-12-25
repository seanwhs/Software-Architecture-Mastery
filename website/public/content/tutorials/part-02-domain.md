# Part 02 — The Domain Ring: Value Objects, the Task State Machine, Events

> **Status:** Completed — Parts 00–01 | **Active:** Part 02 | **Next:** Part 03
> **Prerequisites:** Part 01 scaffold green · **Reading time:** 15 min · **Hands-on time:** 50 min

## The Target

A `src/domain/` ring that imports nothing from any other ring: three value objects (`TaskId`, `TaskTitle`, `TaskPriority`), the `Task` aggregate with its enforced state machine (`todo → doing → done`, `done → todo` via reopen), a shared error vocabulary, and four domain events. Every behaviour has a passing test; the ring has zero technology imports, verified by the boundaries config from Part 01.

## The Concept

Two patterns carry this part (main book Ch. 5.2–5.3):

- **Value objects validate at construction.** An invalid title cannot exist in memory, let alone in storage — validation is not a step, it is a property of the object. `TaskTitle.from("  ")` throws; there is no way to hold an empty-titled Task.
- **The aggregate root owns the state machine.** Transitions are methods on `Task`; invalid moves are refused as behaviour (`Result` values), not policed by UI guards or scattered booleans. The API contract's 409 for invalid transitions exists because the *domain* said no first.

## The Implementation

### Step 02.1 — The error vocabulary

`src/domain/errors.ts` — the only error type the rings share (Appendix C.3):

```ts
export type DomainErrorCode =
  | "EMPTY_TITLE" | "TITLE_TOO_LONG" | "INVALID_PRIORITY" | "INVALID_DUE_DATE"
  | "INVALID_TRANSITION" | "TASK_NOT_FOUND" | "STORAGE_UNAVAILABLE";

export class DomainError extends Error {
  constructor(readonly code: DomainErrorCode, message: string) {
    super(message);
    this.name = "DomainError";
  }
}

export class EmptyTitleError extends DomainError {
  constructor() { super("EMPTY_TITLE", "A task title must not be empty."); }
}
export class TitleTooLongError extends DomainError {
  constructor(readonly length: number) {
    super("TITLE_TOO_LONG", `A task title must be at most 120 characters (got ${length}).`);
  }
}
export class InvalidPriorityError extends DomainError {
  constructor(readonly raw: string) {
    super("INVALID_PRIORITY", `Priority must be low, medium or high (got "${raw}").`);
  }
}
export class InvalidDueDateError extends DomainError {
  constructor() { super("INVALID_DUE_DATE", "A due date, when present, must be after the creation instant."); }
}
export class InvalidTransitionError extends DomainError {
  constructor(readonly from: TaskStatus, readonly to: TaskStatus) {
    super("INVALID_TRANSITION",
      `A task cannot move from "${from}" to "${to}". Allowed: todo → doing → done, and done → todo via reopen.`);
  }
}
export class TaskNotFoundError extends DomainError {
  constructor(readonly id: string) { super("TASK_NOT_FOUND", `No task exists with id "${id}".`); }
}
export class StorageUnavailableError extends DomainError {
  constructor(readonly detail: string) {
    super("STORAGE_UNAVAILABLE", `Task storage is unavailable: ${detail}`);
  }
}

export type TaskStatus = "todo" | "doing" | "done";
```

### Step 02.2 — Value objects

`src/domain/task-title.ts`:

```ts
import { EmptyTitleError, TitleTooLongError } from "./errors";

export class TaskTitle {
  private constructor(readonly value: string) {}

  static from(raw: string): TaskTitle {
    const trimmed = raw.trim();
    if (trimmed.length === 0) throw new EmptyTitleError();
    if (trimmed.length > 120) throw new TitleTooLongError(trimmed.length);
    return new TaskTitle(trimmed);
  }

  equals(other: TaskTitle): boolean { return this.value === other.value; }
  toString(): string { return this.value; }
}
```

`src/domain/priority.ts`:

```ts
import { InvalidPriorityError } from "./errors";

export const PRIORITIES = ["high", "medium", "low"] as const;
export type Priority = (typeof PRIORITIES)[number];

export class TaskPriority {
  private constructor(readonly value: Priority) {}

  static from(raw: string): TaskPriority {
    const candidate = PRIORITIES.find((p) => p === raw.trim().toLowerCase());
    if (!candidate) throw new InvalidPriorityError(raw);
    return new TaskPriority(candidate);
  }

  /** Higher priority sorts first: high=0, medium=1, low=2. */
  get sortWeight(): number { return PRIORITIES.indexOf(this.value); }

  equals(other: TaskPriority): boolean { return this.value === other.value; }
}
```

`src/domain/ids.ts` — identity plus the instant convention:

```ts
import { InvalidDueDateError } from "./errors";

export class TaskId {
  private constructor(readonly value: string) {}

  static from(raw: string): TaskId {
    const candidate = raw.trim();
    if (!candidate.startsWith("t_") || candidate.length < 3) {
      throw new Error(`TaskId must match "t_*" (got "${raw}")`);
    }
    return new TaskId(candidate);
  }

  static isValid(raw: string): boolean { return raw.startsWith("t_") && raw.length >= 3; }
}

/** An instant in time: ISO-8601 UTC string; ordering is lexicographic (Appendix C.1). */
export type Instant = string;

export function assertDueAfter(dueAt: Instant, createdAt: Instant): void {
  if (dueAt <= createdAt) throw new InvalidDueDateError();
}
```

### Step 02.3 — Domain events

`src/domain/events.ts`:

```ts
import type { Instant, TaskId } from "./ids";

export type DomainEventType =
  | "TaskCreated" | "TaskStarted" | "TaskCompleted" | "TaskReopened";

export interface DomainEvent {
  readonly type: DomainEventType;
  readonly taskId: string;
  readonly at: Instant;
}

export const taskCreated  = (taskId: TaskId, at: Instant): DomainEvent =>
  ({ type: "TaskCreated",  taskId: taskId.value, at });
export const taskStarted   = (taskId: TaskId, at: Instant): DomainEvent =>
  ({ type: "TaskStarted",   taskId: taskId.value, at });
export const taskCompleted = (taskId: TaskId, at: Instant): DomainEvent =>
  ({ type: "TaskCompleted", taskId: taskId.value, at });
export const taskReopened  = (taskId: TaskId, at: Instant): DomainEvent =>
  ({ type: "TaskReopened",  taskId: taskId.value, at });
```

### Step 02.4 — The aggregate root

`src/domain/task.ts` — the state machine as methods (full listing in `app/src/domain/task.ts`; the essentials):

```ts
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

  static openNew(id: TaskId, title: TaskTitle, priority: TaskPriority, now: Instant, dueAt?: Instant): Task {
    if (dueAt !== undefined) assertDueAfter(dueAt, now);
    return new Task(id, title, priority, "todo", now, now, dueAt);
  }

  static fromSnapshot(s: TaskSnapshot): Task { /* rehydrates, re-validating */ }

  start(clockNow: Instant): Result<Task, DomainError> {
    if (this.status !== "todo") return err(new InvalidTransitionError(this.status, "doing"));
    return ok(new Task(this.id, this.title, this.priority, "doing", this.createdAt, clockNow, this.dueAt));
  }

  complete(clockNow: Instant): Result<Task, DomainError> {
    if (this.status !== "doing") return err(new InvalidTransitionError(this.status, "done"));
    return ok(new Task(this.id, this.title, this.priority, "done", this.createdAt, clockNow,
                       this.dueAt, clockNow));
  }

  reopen(clockNow: Instant): Result<Task, DomainError> {
    if (this.status !== "done") return err(new InvalidTransitionError(this.status, "todo"));
    return ok(new Task(this.id, this.title, this.priority, "todo", this.createdAt, clockNow, this.dueAt));
  }

  toSnapshot(): TaskSnapshot { /* plain-data shape for ports */ }
}
```

Every mutation returns a **new** Task — aggregates are immutable snapshots, which is what makes `toSnapshot()` trivially safe for any adapter.

### Step 02.5 — Fill out the test suite

Replace the Part 01 stub with the full `tests/domain.test.ts` from `app/tests/` (16 tests): title/priority validation, id rules, the happy path `todo → doing → done`, refusal paths with typed error codes, reopen clearing `completedAt`, snapshot round-trips, and "no zombie objects" (invalid snapshots throw at rehydration).

## The Verification

```bash
npx vitest run tests/domain.test.ts    # 16 passed
npx tsc --noEmit                       # clean
npx eslint src --max-warnings 0        # clean — and note what it DIDN'T flag:
```

**Pass condition:** all domain tests green, typecheck clean, lint clean. The lint being clean with an empty `allow` list for `domain` proves the ring imports nothing — try adding `import { fetch } from "…"` anywhere in `src/domain/` and watch it go red (then remove it). That red is Part 06's whole philosophy arriving early.
