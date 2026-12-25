import { taskCompleted, taskReopened, taskStarted } from "../domain/events";
import { TaskId } from "../domain/ids";
import { err, ok, type Result, type Task } from "../domain/task";
import { TaskNotFoundError, type DomainError } from "../domain/errors";
import type { Clock, EventPublisher, TaskRepository } from "./ports";

/**
 * Transition use cases share one shape: load the aggregate via the port,
 * invoke the domain rule, persist, publish the fact. The rule lives in the
 * entity — these classes only orchestrate (main book Ch. 5.5).
 */

async function transition(
  tasks: TaskRepository,
  clock: Clock,
  idRaw: string,
  move: (task: Task, now: ReturnType<Clock["now"]>) => Result<Task, DomainError>,
  announce: (id: TaskId, at: ReturnType<Clock["now"]>) => void,
): Promise<Result<Task, DomainError>> {
  let id: TaskId;
  try {
    id = TaskId.from(idRaw);
  } catch {
    return err(new TaskNotFoundError(idRaw));
  }
  const task = await tasks.findById(id);
  if (!task) return err(new TaskNotFoundError(idRaw));
  const now = clock.now();
  const outcome = move(task, now);
  if (!outcome.ok) return err(outcome.error);
  await tasks.save(outcome.value);
  announce(id, now);
  return ok(outcome.value);
}

export class StartTask {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly clock: Clock,
    private readonly events: EventPublisher,
  ) {}
  execute(idRaw: string): Promise<Result<Task, DomainError>> {
    return transition(this.tasks, this.clock, idRaw, (t, now) => t.start(now), (id, at) =>
      this.events.publish(taskStarted(id, at)),
    );
  }
}

export class CompleteTask {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly clock: Clock,
    private readonly events: EventPublisher,
  ) {}
  execute(idRaw: string): Promise<Result<Task, DomainError>> {
    return transition(
      this.tasks,
      this.clock,
      idRaw,
      (t, now) => t.complete(now),
      (id, at) => this.events.publish(taskCompleted(id, at)),
    );
  }
}

export class ReopenTask {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly clock: Clock,
    private readonly events: EventPublisher,
  ) {}
  execute(idRaw: string): Promise<Result<Task, DomainError>> {
    return transition(
      this.tasks,
      this.clock,
      idRaw,
      (t, now) => t.reopen(now),
      (id, at) => this.events.publish(taskReopened(id, at)),
    );
  }
}

export class DeleteTask {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly clock: Clock,
    private readonly events: EventPublisher,
  ) {}
  async execute(idRaw: string): Promise<Result<Task, DomainError>> {
    void this.clock;
    void this.events; // deletion is a fact without a domain event in v1 (Appendix C.2)
    try {
      const id = TaskId.from(idRaw);
      const task = await this.tasks.findById(id);
      if (!task) return err(new TaskNotFoundError(idRaw));
      await this.tasks.delete(id);
      return ok(task);
    } catch (e) {
      return err(e as DomainError);
    }
  }
}
