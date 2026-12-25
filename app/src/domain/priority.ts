import { InvalidPriorityError } from "./errors";

/** The three priority levels, ordered high → low for list sorting. */
export const PRIORITIES = ["high", "medium", "low"] as const;
export type Priority = (typeof PRIORITIES)[number];

/**
 * Priority — a value object with a fixed, validated vocabulary.
 * Sorting weight is derived, never stored.
 */
export class TaskPriority {
  private constructor(readonly value: Priority) {}

  static from(raw: string): TaskPriority {
    const candidate = PRIORITIES.find((p) => p === raw.trim().toLowerCase());
    if (!candidate) throw new InvalidPriorityError(raw);
    return new TaskPriority(candidate);
  }

  /** Higher priority sorts first: high=0, medium=1, low=2. */
  get sortWeight(): number {
    return PRIORITIES.indexOf(this.value);
  }

  equals(other: TaskPriority): boolean {
    return this.value === other.value;
  }
}
