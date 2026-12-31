# Part 09 — Extension Track: CQRS and Service Boundaries

> **Status:** Extension track (Parts 07–10) | **Completed:** Parts 00–08 | **Active:** Part 09 | **Next:** Part 10
> **Prerequisites:** Part 08 · Book Ch. 12.2–12.3 · **Reading time:** 15 min · **Hands-on time:** 45 min

## The Target

An order flow where write intent and read behavior are separated *in code* before they are separated *in deployment* — and a bounded-context map for Orders, Payments, and Inventory that states, boundary by boundary, whether each is currently a module, a process, or an independently deployed service, plus the evidence required before it graduates.

## The Concept

- **Commands express intent; queries return data** (Book Ch. 12.2). `PlaceOrder` can be rejected; `GetOrderSummary` cannot mutate. TaskFlow already teaches this shape (Ch. 2.9's CQS, applied in the application ring) at single-store scale.
- **Projections earn their keep.** A read projection (materialized "orders by day" table, search index, dashboard rollup) appears when read *shape*, read *load*, or ownership justifies it — not before. Once asynchronous, freshness is a user-visible property of every read that consumes it.
- **Bounded context ≠ microservice** (Book Ch. 12.3). A context is a model boundary; a microservice is a deployment and ownership boundary. The same context map usually contains both today: module, process, or service on its own line.

## The Implementation

### Step 09.1 — One command, one query, same store

Python:

```python
def place_order(cmd, orders, bus):
    order = Order.open(cmd.customer_id, cmd.lines)   # invariants live HERE
    orders.save(order)                               # one transaction
    bus.publish(order.pull_events())                 # outbox from Part 08

def order_summary(query, read_store):
    return read_store.get(query.order_id)            # never mutates
```

JavaScript:

```javascript
async function placeOrder(cmd, orders, outbox) {
  const order = Order.open(cmd.customerId, cmd.lines);
  await orders.saveWithOutbox(order);   // commit invariants + event atomically
}

const getOrderSummary = (query, view) => view.get(query.orderId);
```

C++:

```cpp
Result<void> placeOrder(const PlaceOrder& cmd, OrderRepository& repo) {
  auto order = Order::open(cmd.customerId, cmd.lines);  // throws/errs on bad input
  if (!order) return order.error();
  return repo.save(*order);
}
OrderSummary getOrderSummary(OrderId id, const ReadModel& view) { return view.get(id); }
```

Java:

```java
void placeOrder(PlaceOrder cmd) throws RejectedCommand {
  Order order = Order.open(cmd.customerId(), cmd.lines()); // aggregate enforces invariants
  repository.saveWithOutbox(order);
}

OrderSummary getOrderSummary(OrderId id) { return readModel.get(id); }
```

### Step 09.2 — Add a projection only when the query earns it

Dashboard requirement: "orders per day per customer, with running totals." Recomputing from write tables is a scan per paint; you now have the *load* trigger. Build a `daily-summary` projection updated from `OrderPlaced`/`OrderCompleted` events. Keep one database — separate handlers, separate tables, same transactional world.

### Step 09.3 — Show freshness honestly

Projection lag was 0 ms (synchronous) and is now a number. Pick it, publish it, render it:

```ts
// TaskFlow-style: the read model reports its own staleness
interface OrderSummary { readonly orders: DayRow[]; readonly generatedAt: string }
// UI line: "totals update within ~2 s of an order completing"
```

The acceptance question from Workbook Lab 8.3, verbatim: *what does a user see between "command succeeded" and "projection current"?* If nobody can answer, the projection is not designed, only built.

### Step 09.4 — Draw the bounded context map

Three contexts — Orders, Payments, Inventory. For each boundary write: who owns the data, what the shared language is ("order" means different aggregates in three ears), and the integration style (customer–supplier via API? published-language via events? anti-corruption layer around the PSP?). Then tag each box:

| Boundary | Today | Trigger to extract |
| --- | --- | --- |
| Orders | module | second team owns its roadmap; release cadence diverges weekly |
| Payments | separate adapter behind a port | compliance isolation, or throughput splits from the core curve |
| Inventory | **process candidate already** | month-end batch melts shared DB; scale profile genuinely differs |

Module, process, or service — decide with Chapter 12.3's invoice (Coordination cost vs network/ops/consistency cost), and record it next to a Workbook-M9-style ADR line.

## The Verification

- Explain why a bounded context does not imply a microservice, using your own map.
- Explain why CQRS does not require event sourcing: your write store is ordinary rows; the projection is derived from committed events, no event-sourced replay anywhere.
- Demonstrate: command rejected on invariant break (show the error path), query served despite write contention (show what the projection *doesn't* see).
- One freshness sentence per read endpoint, in the UI copy or API docs.

> Next: Part 10 — Twelve-Factor, cloud-native delivery, and resilience.
