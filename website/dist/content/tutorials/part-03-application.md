# Part 03 — The Application Ring: Ports, Use Cases, and Fakes

> **Status:** Completed — Parts 00–02 | **Active:** Part 03 | **Next:** Part 04
> **Prerequisites:** Part 02 domain green · **Reading time:** 15 min · **Hands-on time:** 50 min

## The Target

A `src/application/` ring containing the four ports (`TaskRepository`, `Clock`, `IdGenerator`, `EventPublisher`), the `Result` helper types, and six use cases — `CreateTask`, `StartTask`, `CompleteTask`, `ReopenTask`, `DeleteTask`, `ListTasks` — each tested against in-memory fakes with no server, no storage and no wall clock. This is the part where the hexagon becomes testable by construction.

## The Concept

- **Ports are owned by the core** (Dependency Inversion, main book Ch. 5.4). The application ring declares what it *needs* — a repository that saves aggregates, a clock that yields instants — and infrastructure will implement it in Part 04. The core never imports an adapter; adapters import the core.
- **Use cases are one user intent each.** Validate through value objects → load the aggregate → invoke the domain rule → persist → publish the fact → return a `Result`. The rule lives in the entity; the use case orchestrates. When a use case grows past that shape, it is usually two use cases wearing a trench coat.
- **Fakes over mocks.** A fake is a working in-memory implementation of a port; tests read like scenario scripts and survive refactors, unlike call-history mocks (main book Ch. 5.8).

## The Implementation

### Step 03.1 — The Result type and ports

`src/application/ports.ts` (with the `Result` type imported from the domain — see `app/src/domain/task.ts` for its definition):

```ts
import type { DomainEvent } from "../domain/events";
import type { Task } from "../domain/task";
import type { Instant, TaskId } from "../domain/ids";

export interface TaskRepository {
  /** Upsert an aggregate snapshot (API adapter maps to PUT, creates via POST). */
  save(task: Task): Promise<void>;
  findById(id: TaskId): Promise<Task | null>;
  findAll(): Promise<Task[]>;
  delete(id: TaskId): Promise<void>;
  /** Sandbox affordance: wipe all persisted tasks (portal Reset control). */
  clear(): Promise<void>;
}

export interface Clock { now(): Instant; }
export interface IdGenerator { next(): string; }
export interface EventPublisher { publish(event: DomainEvent): void; }

/** Read projection for the ListTasks query (CQRS-lite). */
export interface TaskSummary {
  readonly id: string;
  readonly title: string;
  readonly status: Task["statusValue"];
  readonly priority: string;
  readonly createdAt: Instant;
  readonly dueAt?: Instant;
}

export type StatusFilter = "all" | "todo" | "doing" | "done";
```

Note the deliberate decision: `clear()` is on the port. The sandbox Reset control needs it, and keeping it on the port (not on one adapter) keeps the contract suite able to verify every adapter honours the reset — including "clear then findById → null".

### Step 03.2 — CreateTask

`src/application/create-task.ts`:

```ts
import { taskCreated } from "../domain/events";
import { TaskId } from "../domain/ids";
import { TaskPriority } from "../domain/priority";
import { Task, err, ok, type Result } from "../domain/task";
import { TaskTitle } from "../domain/task-title";
import type { DomainError } from "../domain/errors";
import type { Clock, EventPublisher, IdGenerator, TaskRepository } from "./ports";

export interface CreateTaskInput {
  readonly title: string;
  readonly priority: string;
  readonly dueAt?: string;
}

export class CreateTask {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
    private readonly events: EventPublisher,
  ) {}

  async execute(input: CreateTaskInput): Promise<Result<Task, DomainError>> {
    try {
      const title = TaskTitle.from(input.title);
      const priority = TaskPriority.from(input.priority);
      const id = TaskId.from(`t_${this.ids.next()}`);
      const now = this.clock.now();
      const task = Task.openNew(id, title, priority, now, input.dueAt);
      await this.tasks.save(task);
      this.events.publish(taskCreated(id, now));
      return ok(task);
    } catch (e) {
      return err(e as DomainError); // value-object validation errors are DomainErrors
    }
  }
}
```

Read what is *absent*: no `Date.now()`, no `Math.random()`, no storage keys, no HTTP. Every environment decision arrived through a port.

### Step 03.3 — The transition family

`StartTask`, `CompleteTask`, `ReopenTask` share one shape — a private `transition()` helper loads the aggregate, applies the move, persists, and announces; `DeleteTask` is load-and-delete (v1 has no deletion event; Appendix C.2 says so out loud). Full listing: `app/src/application/complete-task.ts`. The pattern worth internalising:

```ts
const outcome = move(task, now);          // the DOMAIN decides
if (!outcome.ok) return err(outcome.error);
await tasks.save(outcome.value);          // persistence only after the rule says yes
announce(id, now);                        // publish the fact, not the intent
```

### Step 03.4 — ListTasks, the read path

`src/application/list-tasks.ts` returns **projections** (`TaskSummary`), not aggregates — the CQRS-lite split (main book Ch. 5.6): commands mutate through the domain; queries return shapes the screen needs. Sorting is priority-first (`high → medium → low`), then newest-first within a priority.

### Step 03.5 — Test with fakes

`tests/use-cases.test.ts` from `app/tests/` builds a rig per test:

```ts
function rig() {
  const repo = new MemoryTaskRepository();        // Part 04 ships it; stub it here first
  const clock = new FixedClock("2026-01-15T09:00:00.000Z");
  const ids = new CounterIdGenerator();
  const events = new CaptureEventPublisher();
  return { repo, clock, events, /* use cases wired to these fakes */ };
}
```

`FixedClock` and `CounterIdGenerator` are three-line classes — the ports' payoff is visible in how small the fakes are. The suite asserts: happy path with the exact event sequence `["TaskCreated","TaskStarted","TaskCompleted","TaskReopened"]`; `EMPTY_TITLE` and `INVALID_PRIORITY` returned as error values; `INVALID_TRANSITION` for complete-before-start; `TASK_NOT_FOUND` on every transition for unknown ids; list filtering and priority-first ordering; and that `ListTasks` returns projections (the exact key set), not aggregates.

For the Part 03 checkpoint, stub `MemoryTaskRepository` in the test file itself (a `Map<string, Task>` behind the port) if you are following strictly in order — Part 04 replaces the stub with the real adapter and the contract suite takes over proving it.

## The Verification

```bash
npx vitest run tests/use-cases.test.ts   # 9 passed
npx tsc --noEmit                         # clean
npx eslint src --max-warnings 0          # clean
```

**Pass condition:** use-case suite green with zero infrastructure imports in `src/application/`. Grep as proof: `grep -r "infrastructure" src/application/` returns nothing — the ring boundary holds in source, not just in the lint config.

## Pitfall lab: the fake that lied

A classic first-draft mistake: stubbing `findById` to return the *input* argument instead of the stored snapshot. The tests still pass — until Part 04's contract suite catches the adapter claiming an unknown task exists. The lesson, tracked as self-check Q310 in the problem bank: **fakes implement the port's contract, not the test's convenience**. When a fake is easier than the truth, the design is telling you the port is wrong.
