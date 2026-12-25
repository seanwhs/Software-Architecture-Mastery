import { taskCreated } from "../domain/events";
import { TaskId } from "../domain/ids";
import { TaskPriority } from "../domain/priority";
import { Task, err, ok, type Result } from "../domain/task";
import { TaskTitle } from "../domain/task-title";
import type { DomainError } from "../domain/errors";
import type { Clock, EventPublisher, IdGenerator, TaskRepository } from "./ports";

/** Input is raw UI text — validation belongs to the value objects, not the UI. */
export interface CreateTaskInput {
  readonly title: string;
  readonly priority: string;
  readonly dueAt?: string;
}

/**
 * CreateTask (use case): validate through value objects → open the aggregate →
 * persist through the port → publish the fact. One user intent, no transport.
 */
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
