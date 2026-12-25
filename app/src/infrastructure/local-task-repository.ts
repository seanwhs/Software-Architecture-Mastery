import type { TaskId } from "../domain/ids";
import { StorageUnavailableError } from "../domain/errors";
import type { Task } from "../domain/task";
import type { TaskRepository } from "../application/ports";
import { rehydrate } from "./mappers";

/**
 * Minimal key/value contract so the localStorage adapter is testable in Node:
 * the browser wrapper (LocalStorageStore) supplies window.localStorage, tests
 * supply a Map. Browser specifics stay in the outermost ring (main book Ch. 5.9).
 */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const STORE_KEY = "taskflow.tasks.v1";

interface SerializedMap {
  [id: string]: ReturnType<Task["toSnapshot"]>;
}

/** Browser adapter over localStorage — sandbox mode's persistence (Ch. 8.3). */
export class LocalStorageTaskRepository implements TaskRepository {
  constructor(private readonly kv: KeyValueStore) {}

  private readAll(): SerializedMap {
    let raw: string | null;
    try {
      raw = this.kv.getItem(STORE_KEY);
    } catch (e) {
      throw new StorageUnavailableError(`read failed: ${String(e)}`);
    }
    if (!raw) return {};
    try {
      return JSON.parse(raw) as SerializedMap;
    } catch {
      return {}; // corrupt payload — start clean rather than crash the sandbox
    }
  }

  private writeAll(map: SerializedMap): void {
    try {
      this.kv.setItem(STORE_KEY, JSON.stringify(map));
    } catch (e) {
      throw new StorageUnavailableError(`write failed: ${String(e)}`);
    }
  }

  async save(task: Task): Promise<void> {
    const map = this.readAll();
    map[task.id.value] = task.toSnapshot();
    this.writeAll(map);
  }

  async findById(id: TaskId): Promise<Task | null> {
    const found = this.readAll()[id.value];
    return found ? rehydrate(found) : null;
  }

  async findAll(): Promise<Task[]> {
    const map = this.readAll();
    return Object.values(map).map((s) => rehydrate(s));
  }

  async delete(id: TaskId): Promise<void> {
    const map = this.readAll();
    delete map[id.value];
    this.writeAll(map);
  }

  async clear(): Promise<void> {
    this.kv.removeItem(STORE_KEY);
  }
}
