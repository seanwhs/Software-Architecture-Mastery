# Module 8 Labs — Event-Driven Systems and CQRS (Field-Guide Extension)

**Outcome:** design versioned events, idempotent consumers, and honest read models. Block B of the expansion — reading: Book Chapter 12; build-along: Tutorial Part 08.

## Lab 8.1 — Event contract (30 minutes)

**Task.** Design an `OrderPlaced` event. Include event ID, aggregate ID, schema version, occurrence time, correlation ID, and payload. State which fields are personal or sensitive data and whether they belong in the event.

**Acceptance:** the event is past-tense, immutable, versioned, and contains only data consumers need.

### Lab 8.1 Answer Key

```json
{
  "eventId": "evt_01H8X2…",
  "eventType": "OrderPlaced",
  "eventVersion": 1,
  "occurredAt": "2026-12-31T09:00:00Z",
  "aggregateId": "order_4711",
  "aggregateSequence": 3,
  "correlationId": "req_9f2c…",
  "causationId": "cmd_placeOrder_5a1",
  "producer": "orders-service",
  "dataClass": "business-internal",
  "data": { "customerId": "cust_88", "lineCount": 2, "totalMinor": 14900, "currency": "EUR" }
}
```

The judgment calls that matter: names are past-tense facts, not commands (`OrderPlaced`, never `PlaceOrder`); `eventId` is globally unique because delivery will be reduplicated; the payload carries *facts* (customer id, totals) rather than instructions to consumers. Personal data: `customerId` is a pseudonymous reference — keep it, and let consumers resolve what each is allowed to see; shipping the customer's email or address inside a widely-replicated event copies regulated data into every consumer's store and every backup, which is a privacy decision made by accident. Data classification and producer ownership are part of the envelope so downstream retention rules have something to grip.

## Lab 8.2 — Idempotent consumer (45 minutes, laptop)

**Task.** Implement a consumer that handles the same event twice without repeating its business effect. Then simulate a crash between the external side effect and inbox persistence. Explain the remaining duplicate window and propose an outbox/inbox or provider-idempotency solution.

### Lab 8.2 Answer Key

The inbox pattern in its smallest honest form (Python; the JavaScript, C++ and Java shapes are in Book Ch. 12.4 and Tutorial Part 08):

```python
def handle(event, inbox, email):
    if inbox.contains(event["eventId"]):
        return
    email.send(event["customerId"], "Order received")
    inbox.record(event["eventId"])
```

Test: deliver the same `OrderPlaced` twice — one email. Now crash between `email.send` and `inbox.record`: on redelivery the inbox says "unseen", so the duplicate email escapes. That is the remaining window — the inbox alone cannot make an external side effect atomic with its own bookkeeping. Fixes, in ascending strength: (a) record the inbox key *with* the local state change in one transaction, and make the external call the last, retryable step (outbox + worker); (b) hand the provider an idempotency key (the `eventId`) so *it* deduplicates — Stripe-style APIs and many email platforms support this; (c) reconciliation: a sweeper compares intended vs. observed effects and repairs, since (a)+(b) still don't span systems without cooperation. "Exactly-once processing" survives review only as "at-least-once delivery plus idempotent handling at the boundaries you control".

## Lab 8.3 — CQRS boundary (30 minutes)

**Task.** For a task dashboard, define one command, one query, the write-side invariant, and a read projection. Choose whether the first version needs separate storage.

**Acceptance:** commands own invariants; queries do not mutate; freshness behavior is documented.

### Lab 8.3 Answer Key

Command: `CompleteTask(taskId, completedAt)` — invariant owner: the task must exist and may only complete once (`TaskFlow`'s `complete-task.ts` is exactly this shape: load, apply the domain rule, persist, publish the fact). Query: `GetTasksByDay(day, owner)` — returns prepared rows, mutates nothing. Projection: a `tasks-by-day` rollup that denormalizes labels and counts so the dashboard does one read per render.

Separate storage? Not yet. One database, two code paths — the TaskFlow application ring's existing split. You earn the store split when the read shape (aggregations, cross-aggregate reports) or read load (dashboards thrash the write table) or ownership (a reporting team) actually separates — and the moment projection writes go async, you must publish freshness: "counts update within ~2 s; a completed task may appear 'open' for that window" becomes part of the UI's contract, which is the point Chapter 12.2 makes and Exercise 8.3 grades. Choosing "same store, separate handlers" with that reasoning is a *pass*, not a cop-out; adopting projections with nobody able to state the staleness budget is the fail.

## Module 8 deliverable

Add to your running capstone file: one event-schema review (a peer annotates your 8.1 envelope for the fields in Ch. 12.1) plus the 8.2 crash-window write-up. Both go into the extension defence (Student Guide Part 6).
