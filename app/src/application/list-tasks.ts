import type { Task } from "../domain/task";
import type { StatusFilter, TaskSummary } from "./ports";

/**
 * ListTasks — the read path (CQRS-lite, main book Ch. 5.6).
 * Returns a projection (TaskSummary), not aggregates: the list screen never
 * needs to hydrate full entities, and the shape is owned by the query.
 */
export interface ListTasksInput {
  readonly status?: StatusFilter;
}

const PRIORITY_ORDER: Record<string, number> = { high: 0, medium: 1, low: 2 };

export class ListTasks {
  constructor(private readonly all: () => Promise<Task[]>) {}

  async execute(input: ListTasksInput = {}): Promise<TaskSummary[]> {
    const tasks = await this.all();
    const filtered =
      input.status && input.status !== "all"
        ? tasks.filter((t) => t.statusValue === input.status)
        : tasks;
    return filtered
      .map((t) => ({
        id: t.id.value,
        title: t.titleValue,
        status: t.statusValue,
        priority: t.priorityValue,
        createdAt: t.created,
        ...(t.due !== undefined ? { dueAt: t.due } : {}),
      }))
      .sort((a, b) => {
        const p = (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3);
        return p !== 0 ? p : b.createdAt.localeCompare(a.createdAt);
      });
  }
}
