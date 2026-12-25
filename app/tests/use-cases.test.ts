import { describe, expect, it } from "vitest";
import { MemoryTaskRepository } from "../src/infrastructure/memory-task-repository";
import { CaptureEventPublisher, CounterIdGenerator, FixedClock } from "../src/infrastructure/system-clock";
import { CreateTask } from "../src/application/create-task";
import { CompleteTask, DeleteTask, ReopenTask, StartTask } from "../src/application/complete-task";
import { ListTasks } from "../src/application/list-tasks";

/**
 * Use-case tests run the hexagon through its ports with fakes only —
 * no server, no storage, no wall clock (main book Ch. 5.8).
 */
const T0 = "2026-01-15T09:00:00.000Z";
const T1 = "2026-01-15T09:05:00.000Z";

function rig() {
  const repo = new MemoryTaskRepository();
  const clock = new FixedClock(T0);
  const ids = new CounterIdGenerator();
  const events = new CaptureEventPublisher();
  return {
    repo,
    clock,
    events,
    create: new CreateTask(repo, clock, ids, events),
    start: new StartTask(repo, clock, events),
    complete: new CompleteTask(repo, clock, events),
    reopen: new ReopenTask(repo, clock, events),
    remove: new DeleteTask(repo, clock, events),
    list: new ListTasks(() => repo.findAll()),
  };
}

describe("CreateTask", () => {
  it("creates a todo task and publishes TaskCreated", async () => {
    const app = rig();
    const res = await app.create.execute({ title: "Ship the portal", priority: "high" });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.value.id.value).toBe("t_0001");
    expect(res.value.statusValue).toBe("todo");
    expect(app.events.published.map((e) => e.type)).toEqual(["TaskCreated"]);
  });

  it("rejects an empty title as a domain error value, not a throw", async () => {
    const app = rig();
    const res = await app.create.execute({ title: "   ", priority: "low" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe("EMPTY_TITLE");
  });

  it("rejects unknown priorities through the value object", async () => {
    const app = rig();
    const res = await app.create.execute({ title: "Valid", priority: "urgent" });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe("INVALID_PRIORITY");
  });
});

describe("Start → Complete → Reopen flow", () => {
  it("walks the happy path and publishes each fact", async () => {
    const app = rig();
    const created = await app.create.execute({ title: "Audit coupling", priority: "medium" });
    if (!created.ok) throw new Error("setup failed");
    const id = created.value.id.value;

    expect((await app.start.execute(id)).ok).toBe(true);
    expect((await app.complete.execute(id)).ok).toBe(true);
    expect((await app.reopen.execute(id)).ok).toBe(true);
    expect(app.events.published.map((e) => e.type)).toEqual([
      "TaskCreated",
      "TaskStarted",
      "TaskCompleted",
      "TaskReopened",
    ]);
  });

  it("refuses complete-before-start with INVALID_TRANSITION", async () => {
    const app = rig();
    const created = await app.create.execute({ title: "Too eager", priority: "low" });
    if (!created.ok) throw new Error("setup failed");
    const res = await app.complete.execute(created.value.id.value);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe("INVALID_TRANSITION");
  });

  it("returns TASK_NOT_FOUND for unknown ids on every transition", async () => {
    const app = rig();
    expect((await app.start.execute("t_nope")).ok).toBe(false);
    expect((await app.complete.execute("t_nope")).ok).toBe(false);
    expect((await app.reopen.execute("t_nope")).ok).toBe(false);
    expect((await app.remove.execute("t_nope")).ok).toBe(false);
  });
});

describe("ListTasks query", () => {
  it("filters by status and sorts high priority first", async () => {
    const app = rig();
    await app.create.execute({ title: "High first", priority: "high" });
    app.clock.advance(T1);
    await app.create.execute({ title: "Low second", priority: "low" });
    await app.create.execute({ title: "Doing third", priority: "medium" });

    const summaries = await app.list.execute({ status: "all" });
    expect(summaries.map((s) => s.priority)).toEqual(["high", "medium", "low"]);

    const doing = await app.list.execute({ status: "doing" });
    expect(doing).toHaveLength(0);

    const id = summaries[1]?.id; // sort is high→medium→low, so "Doing third" sits at index 1
    if (!id) throw new Error("setup failed");
    await app.start.execute(id);
    const doingNow = await app.list.execute({ status: "doing" });
    expect(doingNow.map((s) => s.title)).toEqual(["Doing third"]);
  });

  it("returns projections, not aggregates", async () => {
    const app = rig();
    await app.create.execute({ title: "Shape check", priority: "medium" });
    const summaries = await app.list.execute({ status: "all" });
    const keys = Object.keys(summaries[0] ?? {}).sort();
    expect(keys).toEqual(["createdAt", "id", "priority", "status", "title"]);
  });
});
