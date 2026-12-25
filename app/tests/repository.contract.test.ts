import { describe, expect, it } from "vitest";
import { TaskId } from "../src/domain/ids";
import { TaskPriority } from "../src/domain/priority";
import { TaskTitle } from "../src/domain/task-title";
import { Task } from "../src/domain/task";
import type { TaskRepository } from "../src/application/ports";
import { MemoryTaskRepository } from "../src/infrastructure/memory-task-repository";
import { LocalStorageTaskRepository } from "../src/infrastructure/local-task-repository";
import { ApiTaskRepository } from "../src/infrastructure/api-task-repository";
import { MockTaskApiServer, mockTransport } from "../src/infrastructure/mock-server";

/**
 * The repository CONTRACT suite (main book Ch. 5.8, workbook Lab 5.2-3).
 * One suite, every adapter: in-memory, localStorage-shaped key/value store,
 * and the REST adapter against the in-page mock server. An adapter that
 * cannot pass this suite cannot silently diverge from the port.
 */
function runRepositoryContract(name: string, makeRepo: () => TaskRepository): void {
  describe(`TaskRepository contract — ${name}`, () => {
    const NOW = "2026-01-15T09:00:00.000Z";
    const LATER = "2026-01-15T10:00:00.000Z";

    function sampleTask(id: string, title = "Contract probe"): Task {
      return Task.openNew(TaskId.from(id), TaskTitle.from(title), TaskPriority.from("high"), NOW);
    }

    it("saves and rehydrates with domain validation intact", async () => {
      const repo = makeRepo();
      const t = sampleTask("t_c001", "Round trip");
      await repo.save(t);
      const loaded = await repo.findById(TaskId.from("t_c001"));
      expect(loaded).not.toBeNull();
      expect(loaded?.titleValue).toBe("Round trip");
      expect(loaded?.statusValue).toBe("todo");
    });

    it("returns null for a missing id (not an error)", async () => {
      const repo = makeRepo();
      expect(await repo.findById(TaskId.from("t_missing"))).toBeNull();
    });

    it("upserts: saving a transitioned aggregate persists the new status", async () => {
      const repo = makeRepo();
      const t = sampleTask("t_c002");
      await repo.save(t);
      const doing = t.start(LATER);
      if (!doing.ok) throw new Error("setup failed");
      await repo.save(doing.value);
      const loaded = await repo.findById(TaskId.from("t_c002"));
      expect(loaded?.statusValue).toBe("doing");
    });

    it("findAll returns every saved aggregate", async () => {
      const repo = makeRepo();
      await repo.save(sampleTask("t_c003"));
      await repo.save(sampleTask("t_c004", "Second"));
      expect((await repo.findAll()).length).toBe(2);
    });

    it("delete removes exactly one aggregate", async () => {
      const repo = makeRepo();
      await repo.save(sampleTask("t_c005"));
      await repo.save(sampleTask("t_c006"));
      await repo.delete(TaskId.from("t_c005"));
      const ids = (await repo.findAll()).map((t) => t.id.value).sort();
      expect(ids).toEqual(["t_c006"]);
    });

    it("clear empties the store (sandbox Reset affordance)", async () => {
      const repo = makeRepo();
      await repo.save(sampleTask("t_c007"));
      await repo.clear();
      expect(await repo.findAll()).toEqual([]);
      expect(await repo.findById(TaskId.from("t_c007"))).toBeNull();
    });
  });
}

runRepositoryContract("memory", () => new MemoryTaskRepository());

runRepositoryContract("local (key/value store)", () => {
  const backing = new Map<string, string>();
  return new LocalStorageTaskRepository({
    getItem: (k) => backing.get(k) ?? null,
    setItem: (k, v) => void backing.set(k, v),
    removeItem: (k) => void backing.delete(k),
  });
});

runRepositoryContract("api (mock server transport)", () => {
  const server = new MockTaskApiServer(() => "2026-01-15T09:00:00.000Z");
  return new ApiTaskRepository(mockTransport(server));
});
