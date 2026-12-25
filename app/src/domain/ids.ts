import { InvalidDueDateError } from "./errors";

/**
 * TaskId — identity of the aggregate root. The prefix keeps ids greppable in
 * logs, exports and bug reports. Generation is delegated to the IdGenerator
 * port (application/ports.ts) — the domain never calls Math.random().
 */
export class TaskId {
  private constructor(readonly value: string) {}

  static from(raw: string): TaskId {
    const candidate = raw.trim();
    if (!candidate.startsWith("t_") || candidate.length < 3) {
      throw new Error(`TaskId must match "t_*" (got "${raw}")`);
    }
    return new TaskId(candidate);
  }

  static isValid(raw: string): boolean {
    return raw.startsWith("t_") && raw.length >= 3;
  }
}

/**
 * An instant in time, as an ISO-8601 UTC string (Appendix C.1).
 * ISO UTC strings order correctly with plain string comparison, which keeps
 * the domain free of locale-dependent date APIs.
 */
export type Instant = string;

export function assertDueAfter(dueAt: Instant, createdAt: Instant): void {
  if (dueAt <= createdAt) {
    // Lexicographic comparison is correct for ISO-8601 UTC strings.
    throw new InvalidDueDateError();
  }
}
