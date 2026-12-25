/**
 * Domain error vocabulary — the only failure type the rings share.
 * Transport adapters translate these codes at the boundary (main book Ch. 5.7,
 * Appendix C.3). Domain code never mentions HTTP.
 */
export type DomainErrorCode =
  | "EMPTY_TITLE"
  | "TITLE_TOO_LONG"
  | "INVALID_PRIORITY"
  | "INVALID_DUE_DATE"
  | "INVALID_TRANSITION"
  | "TASK_NOT_FOUND"
  | "STORAGE_UNAVAILABLE";

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "DomainError";
  }
}

export class EmptyTitleError extends DomainError {
  constructor() {
    super("EMPTY_TITLE", "A task title must not be empty.");
  }
}

export class TitleTooLongError extends DomainError {
  constructor(readonly length: number) {
    super("TITLE_TOO_LONG", `A task title must be at most 120 characters (got ${length}).`);
  }
}

export class InvalidPriorityError extends DomainError {
  constructor(readonly raw: string) {
    super("INVALID_PRIORITY", `Priority must be low, medium or high (got "${raw}").`);
  }
}

export class InvalidDueDateError extends DomainError {
  constructor() {
    super("INVALID_DUE_DATE", "A due date, when present, must be after the creation instant.");
  }
}

export class InvalidTransitionError extends DomainError {
  constructor(
    readonly from: TaskStatus,
    readonly to: TaskStatus,
  ) {
    super(
      "INVALID_TRANSITION",
      `A task cannot move from "${from}" to "${to}". Allowed: todo → doing → done, and done → todo via reopen.`,
    );
  }
}

export class TaskNotFoundError extends DomainError {
  constructor(readonly id: string) {
    super("TASK_NOT_FOUND", `No task exists with id "${id}".`);
  }
}

export class StorageUnavailableError extends DomainError {
  constructor(readonly detail: string) {
    super("STORAGE_UNAVAILABLE", `Task storage is unavailable: ${detail}`);
  }
}

/** Task lifecycle states: todo → doing → done, and done → todo via reopen. */
export type TaskStatus = "todo" | "doing" | "done";
