# Part 08 — Extension Track: Event Contracts and Idempotent Consumers

> **Status:** Extension track (Parts 07–10) | **Completed:** Parts 00–07 | **Active:** Part 08 | **Next:** Part 09
> **Prerequisites:** Part 07 · Book Ch. 12.1 · **Reading time:** 15 min · **Hands-on time:** 60 min

## The Target

An `OrderPlaced` event that a second process could consume safely: versioned envelope, unique event ID, published only after the order transaction commits (or honestly labelled as a dual-write), and a consumer that survives duplicate delivery without sending the customer two emails. You will then *break it deliberately* — crash between the side effect and the inbox write — and write down exactly who is exposed.

## The Concept

- **Events are facts, not commands** (Book Ch. 12.1). Past tense, immutable, versioned. `OrderPlaced` happened; consumers decide what it means. The envelope fields — event ID, type, aggregate id/version, schema version, occurred-at, correlation/causation, producer, classification — are the reviewer checklist, and the field guide's event-driven card prints the same list.
- **The dual-write problem.** Publishing after commit leaves a window: the order is stored, the process dies, the event never exists. Publishing before commit lets consumers react to a transaction that rolls back. The production answer is a **transactional outbox**: write an `outbox` row in the same transaction as the order; a separate publisher forwards it to the broker and marks it sent.
- **At-least-once means consumers deduplicate.** Assume every event can arrive twice. The inbox pattern (Book Ch. 12.4) records processed event IDs and skips repeats — and Part 08's crash exercise shows why that alone is not atomicity.

## The Implementation

### Step 08.1 — Define the event contract

```json
{
  "eventId": "evt_01J...", "eventType": "OrderPlaced", "schemaVersion": 1,
  "orderId": "ord_4711", "occurredAt": "2026-12-31T09:00:00Z",
  "correlationId": "req_9f2c", "payload": { "customerId": "cust_88", "totalMinor": 14900, "currency": "EUR" }
}
```

Every field must earn its place: `customerId` is a reference (fine); a customer email inside a widely-replicated event copies personal data into every consumer and every backup (not fine without a reason). Write the data classification beside it (Workbook Lab 8.1).

### Step 08.2 — Publish after commit — then find the hole

In your language of choice, place the order in a transaction, publish after commit, draw the kill -9 timeline on paper: commit → **crash here** → publish. The order exists; nobody knows. Two options, both documented in the outbox style: write the outbox row inside the transaction and let a poller publish (at-least-once, safe), or use the provider's transactional publish if the platform offers it — and state which you chose and its latency cost.

### Step 08.3 — An idempotent consumer, four ways

Python:

```python
def handle(event, inbox, email):
    if inbox.contains(event["eventId"]):
        return
    email.send(event["customerId"], "Order received")
    inbox.record(event["eventId"])
```

JavaScript:

```javascript
async function handle(event, inbox, email) {
  if (await inbox.contains(event.eventId)) return;
  await email.send(event.customerId, "Order received");
  await inbox.record(event.eventId);
}
```

C++:

```cpp
void handle(const OrderPlaced& event, Inbox& inbox, Email& email) {
  if (inbox.contains(event.eventId)) return;
  email.send(event.customerId, "Order received");
  inbox.record(event.eventId);
}
```

Java:

```java
void handle(OrderPlaced event) {
  if (inbox.exists(event.eventId())) return;
  email.send(event.customerId(), "Order received");
  inbox.record(event.eventId());
}
```

Deliver the same event twice: one email. That is the acceptance line.

### Step 08.4 — Crash between side effect and inbox record

Now kill the process after `email.send` but before `inbox.record`. Redelivery repeats the email. Build, on paper or in a test harness (in the TaskFlow app you would wire two in-memory fakes and one counter), these three and record which closes the window:

1. **Inbox-with-transaction**: record the key in the same store/transaction as the state change; the *external* call moves after commit — still one window, now visible.
2. **Provider idempotency key**: pass `eventId` to the email/payment API; the provider deduplicates. Closes the window *within* that provider's contract.
3. **Reconciliation**: a sweeper compares intended notifications against sent ones and repairs drift. Closes what the other two miss across systems.

## The Verification

Without these you have not passed Part 08:

- Show the duplicate-delivery test passing (one business effect, two deliveries).
- **Explain why an inbox alone cannot make an external side effect atomic** — the crash window is between two systems; the inbox is in one.
- Name where each event field is enforced (schema validation at the consumer edge? contract test? broker registry?) and what happens on a version bump — producer first, consumer tolerant, or schema-compatible evolution.
- State your outbox design in one sentence with its cost (publish latency, publisher process, at-least-once ordering caveats per aggregate).

> Next: Part 09 — CQRS and service boundaries.
