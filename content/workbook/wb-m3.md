# Module 3 Labs — Hexagonal and Domain-Driven

## Lab 3.1 — Port Extraction: The Leaky Adapter (45 minutes, laptop recommended)

**Scenario.** TaskFlow almost shipped with this `Task` entity. Identify every leak, extract the ports, and make the tests honest again.

```ts
// domain/task.ts — THE LEAKY VERSION (do not imitate)
import { fetchJson, API_BASE } from "../infrastructure/http";
export type Task = {
  id: string; title: string; status: "todo" | "doing" | "done";
  createdAt: string;            // ISO string straight from the API
  updatedAt: string;
};
export async function loadTask(id: string): Promise<Task> {
  const raw = await fetchJson(`${API_BASE}/tasks/${id}`);
  return { id: raw.id, title: raw.task_title, status: raw.status,
           createdAt: raw.created_at, updatedAt: raw.updated_at };   // (A)
}
export function completeTask(task: Task): Task | "ERROR" {
  if (task.status === "doing") {
    const updated = { ...task, status: "done", updatedAt: new Date().toISOString() };
    fetchJson(`${API_BASE}/tasks/${task.id}/complete`, { method: "POST" });  // (B)
    return updated;
  }
  return "ERROR";                                                   // (C)
}
export function isDueSoon(task: Task, minutes = 60): boolean {
  if (!task.createdAt) return false;
  return (new Date(task.createdAt).getTime() + minutes * 60000) > Date.now();  // (D)
}
```

**Your task.** (a) Name the ring each leaking line belongs to. (b) Rewrite as a hexagon: entity, ports, use case, mapper, and the error strategy (replace the `"ERROR"` string). (c) Rewrite the test for `completeTask` — before (what would it need?) and after (what does it need?).

## Lab 3.1 Answer Key

(a) Ring placement: (A) the JSON field mapping (`task_title` snake_case) is **infrastructure** — wire format; (B) the `fetchJson` call is **infrastructure** (transport) invoked from what should be an application use case — the domain knows the URL scheme; (C) the string error is the missing **error strategy** (domain errors as values, typed); (D) `Date.now()` is time infrastructure — needs the **Clock** port — and the ISO string makes the domain parse text it should not own.

(b) The clean shape (tutorials Part 02–04 build it fully):

```ts
// domain/task.ts — pure
export class Task {
  private constructor(
    readonly id: TaskId, readonly title: TaskTitle, readonly status: TaskStatus,
    readonly createdAt: Instant, readonly updatedAt: Instant,
  ) {}
  complete(clock: Clock): Result<Task, DomainError> {
    if (this.status !== "doing") return err(new InvalidTransitionError(this.status, "done"));
    return ok(new Task(this.id, this.title, "done", this.createdAt, clock.now()));
  }
}
// application/ports.ts — the seams
export interface TaskRepository { findById(id: TaskId): Promise<Task | null>; save(t: Task): Promise<void>; }
export interface Clock { now(): Instant; }
// application/complete-task.ts — orchestration only
export class CompleteTask {
  constructor(private tasks: TaskRepository, private clock: Clock) {}
  async execute(id: TaskId): Promise<Result<Task, DomainError>> {
    const task = await this.tasks.findById(id);
    if (!task) return err(new TaskNotFoundError(id));
    const res = task.complete(this.clock);
    if (!res.ok) return res;
    await this.tasks.save(res.value);
    return res;
  }
}
// infrastructure/mappers.ts — (A)'s knowledge lives here
export function mapTaskDto(raw: TaskDto): Task { /* snake_case → domain, Instant parsing */ }
```

(c) Before: the test for `completeTask` needs a running API (or a network-mocking library), real wall-clock injection, and string-matching on `"ERROR"` — slow, brittle, and blind to which error. After: a use-case test with an in-memory repository and `new FixedClock(Instant.parse("2026-01-15T09:00:00Z"))` asserting `ok(err(InvalidTransitionError))` for a `todo` task — milliseconds, offline, and the error is a typed value the UI can map (409) and the user can read.

::: key
The diff's moral: nothing about the business changed — only where knowledge lives. Wire formats, URLs, wall clocks and error strings all moved outward past the ports; the domain became a pure library. That is the whole hexagon, and the test suite's 12 ms runtime is its receipt.
:::

## Lab 3.2 — Aggregate Boundary Worksheet (25 minutes, worksheet)

Decide the aggregate(s) for each model, name the invariant that drives the decision, and mark the root. Defend "no aggregate needed" where it is true.

1. Task + its comments (max 200 per task; comment authors cannot comment after `done`)
2. User profile + avatar image bytes
3. Order + order lines (total must equal sum of lines)
4. Tasks across a team board (max 500 open tasks per board)
5. Tag dictionary (global) + task's tag references (max 5 per task)
6. Task + its assignee's display name (shown on cards)

### Answer Key

1. **One aggregate; Task is root, comments inside.** Invariants: comment-count ceiling and the closed-task rule span both objects, so they must change together — guard them in `Task.addComment()`.
2. **No aggregate; the avatar is a value object (or asset reference) on the profile.** No cross-object invariant — bundling bytes into an aggregate makes every profile read drag megabytes.
3. **One aggregate; Order is root.** The total-equals-sum invariant spans the lines; external code loads/saves only through the root, and lines have no life outside the order.
4. **Board is a separate aggregate from Task — with care.** The 500-open ceiling spans tasks on a board, so enforcement belongs to the Board aggregate (or a policy service over a query); making all tasks one aggregate would serialize every user's edits — the classic aggregate-size trap. State the trade-off explicitly: eventual enforcement (a projection counting opens) is the scalable choice; strict enforcement serialises.
5. **Two aggregates: Tag (dictionary, its own lifecycle) and Task (root holding up to five tag **references**).** The max-5 invariant lives in Task; the dictionary is referenced by id — copies of names would be a consistency bug, references are not.
6. **No aggregate; the assignee's name is a read-model projection.** The name belongs to the User aggregate; the task card displays a denormalised projection that is allowed to lag — a CQRS-lite read, not an invariant.

::: deep
The worksheet's scoring rule mirrors DDD guidance: aggregates exist to enforce invariants transactionally; everything else is a reference or a projection. When two candidates "must change together" for consistency, aggregate them; when they only must "relate", reference them; when they must merely "display together", project them.
:::
