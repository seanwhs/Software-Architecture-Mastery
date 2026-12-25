import type { TaskId } from "../domain/ids";
import type { Task } from "../domain/task";
import { rehydrate } from "./mappers";
import type { TaskRepository } from "../application/ports";

/**
 * In-memory adapter: the test/sandbox default. A Map of snapshots — fast,
 * deterministic, and the reference implementation for the contract suite.
 */
export class MemoryTaskRepository implements TaskRepository {
  private store = new Map<string, Task>();

  async save(task: Task): Promise<void> {
    this.store.set(task.id.value, task);
  }

  async findById(id: TaskId): Promise<Task | null> {
    return this.store.get(id.value) ?? null;
  }

  async findAll(): Promise<Task[]> {
    return [...this.store.values()];
  }

  async delete(id: TaskId): Promise<void> {
    this.store.delete(id.value);
  }

  async clear(): Promise<void> {
    this.store.clear();
  }
}

export { rehydrate };
