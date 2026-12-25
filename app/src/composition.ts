import { SystemClock, SubscriberEventBus, UuidGenerator } from "./infrastructure/system-clock";
import { MemoryTaskRepository } from "./infrastructure/memory-task-repository";
import { LocalStorageStore } from "./infrastructure/local-store";
import { LocalStorageTaskRepository } from "./infrastructure/local-task-repository";
import { ApiTaskRepository, type Transport } from "./infrastructure/api-task-repository";
import { MockTaskApiServer, mockTransport } from "./infrastructure/mock-server";
import { CreateTask } from "./application/create-task";
import { CompleteTask, DeleteTask, ReopenTask, StartTask } from "./application/complete-task";
import { ListTasks } from "./application/list-tasks";
import type { TaskRepository } from "./application/ports";

/**
 * The composition root (main book Ch. 5.4, tutorial Part 05).
 * Environment decisions — persistence, time, identity, effects — are wiring
 * choices made HERE and nowhere else. Every mode below implements the same
 * four ports, which is why the domain and UI never change per environment.
 */
export type StorageMode = "memory" | "local" | "api";

export interface TaskFlowConfig {
  /** "memory" (ephemeral) | "local" (localStorage sandbox) | "api" (REST contract). */
  storage?: StorageMode;
  /** Required when storage === "api"; the literal "mock" wires the in-page mock server. */
  apiBase?: string;
  /** Show the "client-side sandbox mode" notice. */
  sandboxBanner?: boolean;
}

export interface TaskFlowUseCases {
  create: CreateTask;
  start: StartTask;
  complete: CompleteTask;
  reopen: ReopenTask;
  remove: DeleteTask;
  list: ListTasks;
}

export interface TaskFlowContext {
  storageMode: StorageMode;
  /** True when the requested mode fell back to memory (private mode, no apiBase…). */
  degraded: boolean;
  sandboxBanner: boolean;
  useCases: TaskFlowUseCases;
  /** The in-process event bus: the portal bridge subscribes to state changes. */
  events: SubscriberEventBus;
  reset(): Promise<void>;
  counts(): Promise<{ todo: number; doing: number; done: number }>;
}

function fetchTransport(apiBase: string): Transport {
  return async (path, init) => {
    const response = await fetch(apiBase.replace(/\/$/, "") + path, {
      method: init?.method ?? "GET",
      body: init?.body,
      headers: init?.headers,
    });
    return { status: response.status, body: await response.text() };
  };
}

export function buildContext(config: TaskFlowConfig = {}): TaskFlowContext {
  const requested = config.storage ?? "memory";
  const clock = new SystemClock();
  const ids = new UuidGenerator();
  const events = new SubscriberEventBus();
  let repo: TaskRepository;
  let mode: StorageMode = requested;
  let degraded = false;
  let mockServer: MockTaskApiServer | undefined;

  if (requested === "local") {
    if (LocalStorageStore.available()) {
      repo = new LocalStorageTaskRepository(new LocalStorageStore());
    } else {
      repo = new MemoryTaskRepository();
      mode = "memory";
      degraded = true; // honest degradation: banner, not a broken app (Ch. 6.7)
    }
  } else if (requested === "api") {
    if (config.apiBase === "mock") {
      mockServer = new MockTaskApiServer();
      const transport = mockTransport(mockServer);
      repo = new ApiTaskRepository(transport);
    } else if (config.apiBase && config.apiBase.length > 0) {
      repo = new ApiTaskRepository(fetchTransport(config.apiBase));
    } else {
      repo = new MemoryTaskRepository();
      mode = "memory";
      degraded = true;
    }
  } else {
    repo = new MemoryTaskRepository();
    mode = "memory";
  }

  const useCases: TaskFlowUseCases = {
    create: new CreateTask(repo, clock, ids, events),
    start: new StartTask(repo, clock, events),
    complete: new CompleteTask(repo, clock, events),
    reopen: new ReopenTask(repo, clock, events),
    remove: new DeleteTask(repo, clock, events),
    list: new ListTasks(() => repo.findAll()),
  };

  return {
    storageMode: mode,
    degraded,
    sandboxBanner: config.sandboxBanner ?? mode !== "api",
    useCases,
    events,
    async reset(): Promise<void> {
      await repo.clear();
      mockServer?.reset();
    },
    async counts() {
      const all = await useCases.list.execute({ status: "all" });
      const count = (status: string) => all.filter((t) => t.status === status).length;
      return { todo: count("todo"), doing: count("doing"), done: count("done") };
    },
  };
}
