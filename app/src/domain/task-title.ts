import { EmptyTitleError, TitleTooLongError } from "./errors";

/**
 * TaskTitle — a value object (main book Ch. 5.2).
 * Validation happens at construction: an invalid title cannot exist in memory,
 * let alone in storage. Equality is attribute equality.
 */
export class TaskTitle {
  private constructor(readonly value: string) {}

  static from(raw: string): TaskTitle {
    const trimmed = raw.trim();
    if (trimmed.length === 0) throw new EmptyTitleError();
    if (trimmed.length > 120) throw new TitleTooLongError(trimmed.length);
    return new TaskTitle(trimmed);
  }

  equals(other: TaskTitle): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
