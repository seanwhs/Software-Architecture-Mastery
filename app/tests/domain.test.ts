import { describe, expect, it } from "vitest";
import { TaskId, assertDueAfter } from "../src/domain/ids";
import { InvalidDueDateError } from "../src/domain/errors";
import { TaskPriority } from "../src/domain/priority";
import { TaskTitle } from "../src/domain/task-title";
import { Task } from "../src/domain/task";

const NOW = "2026-01-15T09:00:00.000Z";

describe("TaskTitle value object", () => {
  it("trims and accepts ordinary titles", () => {
    expect(TaskTitle.from("  Ship v2  ").value).toBe("Ship v2");
  });
  it("refuses empty and whitespace-only titles", () => {
    expect(() => TaskTitle.from("   ")).toThrow(/must not be empty/);
  });
  it("refuses titles over 120 characters", () => {
    expect(() => TaskTitle.from("x".repeat(121))).toThrow(/at most 120/);
  });
  it("equality is attribute equality", () => {
    expect(TaskTitle.from("same").equals(TaskTitle.from("same"))).toBe(true);
  });
});

describe("TaskPriority value object", () => {
  it("normalises case and whitespace", () => {
    expect(TaskPriority.from(" HIGH ").value).toBe("high");
  });
  it("refuses unknown levels", () => {
    expect(() => TaskPriority.from("urgent")).toThrow(/low, medium or high/);
  });
  it("sorts high before low", () => {
    expect(TaskPriority.from("high").sortWeight).toBeLessThan(TaskPriority.from("low").sortWeight);
  });
});

describe("TaskId", () => {
  it("requires the t_ prefix", () => {
    expect(TaskId.isValid("t_01")).toBe(true);
    expect(TaskId.isValid("task-1")).toBe(false);
  });
});

describe("Task aggregate — the state machine", () => {
  function newTask(title = "Write the ADR"): Task {
    return Task.openNew(
      TaskId.from("t_test1"),
      TaskTitle.from(title),
      TaskPriority.from("medium"),
      NOW,
    );
  }

  it("opens in todo", () => {
    const t = newTask();
    expect(t.statusValue).toBe("todo");
    expect(t.completed).toBeUndefined();
  });

  it("transitions todo → doing → done, stamping timestamps from the clock", () => {
    const t = newTask();
    const doing = t.start("2026-01-15T10:00:00.000Z");
    expect(doing.ok).toBe(true);
    if (!doing.ok) return;
    expect(doing.value.statusValue).toBe("doing");
    const done = doing.value.complete("2026-01-15T11:00:00.000Z");
    expect(done.ok).toBe(true);
    if (!done.ok) return;
    expect(done.value.statusValue).toBe("done");
    expect(done.value.completed).toBe("2026-01-15T11:00:00.000Z");
  });

  it("refuses complete from todo with a typed error", () => {
    const res = newTask().complete(NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.error.code).toBe("INVALID_TRANSITION");
  });

  it("refuses start from doing and reopen from doing", () => {
    const doing = newTask().start(NOW);
    expect(doing.ok).toBe(true);
    if (!doing.ok) return;
    expect(doing.value.start(NOW).ok).toBe(false);
    expect(doing.value.reopen(NOW).ok).toBe(false);
  });

  it("allows done → todo only via reopen", () => {
    const done = newTask().start(NOW);
    if (!done.ok) throw new Error("setup failed");
    const completed = done.value.complete(NOW);
    if (!completed.ok) throw new Error("setup failed");
    const reopened = completed.value.reopen("2026-01-15T12:00:00.000Z");
    expect(reopened.ok).toBe(true);
    if (!reopened.ok) return;
    expect(reopened.value.statusValue).toBe("todo");
    expect(reopened.value.completed).toBeUndefined(); // completion cleared on reopen
  });

  it("survives a snapshot round-trip with validation intact", () => {
    const t = newTask().start(NOW);
    if (!t.ok) throw new Error("setup failed");
    const revived = Task.fromSnapshot(t.value.toSnapshot());
    expect(revived.id.value).toBe("t_test1");
    expect(revived.statusValue).toBe("doing");
  });

  it("refuses a due date before creation", () => {
    expect(() => assertDueAfter("2026-01-01T00:00:00.000Z", NOW)).toThrow(InvalidDueDateError);
    expect(() => assertDueAfter("2026-02-01T00:00:00.000Z", NOW)).not.toThrow();
  });

  it("refuses invalid snapshots at rehydration (no zombie objects)", () => {
    expect(() =>
      Task.fromSnapshot({
        id: "t_test1",
        title: "",
        priority: "medium",
        status: "todo",
        createdAt: NOW,
        updatedAt: NOW,
      }),
    ).toThrow(/must not be empty/);
  });
});
