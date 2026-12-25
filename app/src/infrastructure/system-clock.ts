import type { Clock, EventPublisher, IdGenerator } from "../application/ports";
import type { DomainEvent } from "../domain/events";

/** Production clock: ISO-8601 UTC strings (Appendix C.1). */
export class SystemClock implements Clock {
  now(): string {
    return new Date().toISOString();
  }
}

/** Test clock: pin time so deadlines and ordering are deterministic. */
export class FixedClock implements Clock {
  constructor(private instant: string) {}
  now(): string {
    return this.instant;
  }
  advance(iso: string): void {
    this.instant = iso;
  }
}

/** Production ids: UUID v4 (crypto), with a non-crypto fallback for old runtimes. */
export class UuidGenerator implements IdGenerator {
  next(): string {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return crypto.randomUUID();
    }
    // Fallback: timestamp + counter + entropy — uniqueness over cryptographic strength.
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

/** Test ids: deterministic t_0001, t_0002, … */
export class CounterIdGenerator implements IdGenerator {
  private n = 0;
  next(): string {
    this.n += 1;
    return String(this.n).padStart(4, "0");
  }
}

/** Test publisher: capture events for assertions. */
export class CaptureEventPublisher implements EventPublisher {
  readonly published: DomainEvent[] = [];
  publish(event: DomainEvent): void {
    this.published.push(event);
  }
}

/**
 * Production/sandbox publisher: an in-process subscriber bus that keeps a
 * bounded history. Side effects subscribe to facts instead of being invoked
 * inline (main book Ch. 5.9, appendix C.2).
 */
export class SubscriberEventBus implements EventPublisher {
  private history: DomainEvent[] = [];
  private listeners = new Set<(event: DomainEvent) => void>();

  constructor(private readonly historyLimit = 100) {}

  publish(event: DomainEvent): void {
    this.history.push(event);
    if (this.history.length > this.historyLimit) this.history.shift();
    for (const listener of this.listeners) listener(event);
  }

  subscribe(listener: (event: DomainEvent) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  recent(): readonly DomainEvent[] {
    return this.history;
  }
}
