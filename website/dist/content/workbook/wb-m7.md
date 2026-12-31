# Module 7 Labs — Design Principles and Patterns (Field-Guide Extension)

**Outcome:** choose a proportionate design and justify its trade-offs. This module extends the six-module core (it is Block A of the Architecture Field Guide expansion — Book Chapter 11 is the reading, Tutorial Part 07 is the build-along). Nothing here replaces Modules 1–6; the pass line and rubric are unchanged.

## Lab 7.1 — KISS/YAGNI review (25 minutes, laptop optional)

**Scenario.** A team has one CSV export requirement. Its proposed design includes a plugin registry, runtime discovery, a generic serializer framework, and six extension interfaces.

**Your task.**

1. Identify the current requirement and the hypothetical requirements.
2. Sketch the simplest design that satisfies today's acceptance criteria.
3. Name the signal that would justify introducing a strategy or port.
4. List the non-functional requirements that remain mandatory even under YAGNI.

**Evidence to submit:** one-page decision note with the attribute bought, cost paid, and trigger for revisiting.

### Lab 7.1 Answer Key

(1) Current requirement: export the present report to CSV. Everything else — additional formats, third-party extensions, runtime discovery — is hypothetical until it appears in a commitment. (2) Simplest design: a direct `exportCsv(report)` function fed by the already-loaded report model; no interface, because there is exactly one implementation and one caller. (3) The trigger: a *second real* format (or a second implementation with its own tests), repeated change pressure at the format boundary, or a testability need the direct function cannot meet. That is when you extract the shared report model and introduce a format Strategy with contract tests — Chapter 11.1's worked example. (4) YAGNI never waives known non-functional requirements: the export path still needs input validation, output escaping (CSV injection), access control, privacy review of the exported fields, observability, and error handling.

Grading note: a note that names "simplicity" without naming the bought attribute, the paid cost, and the revisit trigger scores partial — the decision, not the opinion, is the artefact.

## Lab 7.2 — SOLID and Strategy kata (40 minutes, laptop)

**Scenario.** A checkout function contains nested conditionals for discount type; every new promotion edits the function and re-tests every older path.

**Your task.** Refactor it around a discount contract in Python, JavaScript, C++, or Java. Add tests that run against at least two strategies.

**Acceptance:** callers do not inspect concrete strategy types; invalid input is rejected; the test suite verifies the observable contract.

### Lab 7.2 Answer Key

The shape (Java; the other three are in Book Ch. 11.4 and Tutorial Part 07):

```java
interface Discount { double apply(double amount); }
record NoDiscount() implements Discount {
  public double apply(double amount) { return amount; }
}
record TenPercentOff() implements Discount {
  public double apply(double amount) { return amount * 0.90; }
}

double checkout(double amount, Discount policy) {
  if (!Double.isFinite(amount) || amount < 0) throw new IllegalArgumentException("amount");
  return policy.apply(amount);
}
```

Contract tests run the *same* suite against every strategy: identity holds for `NoDiscount`, the 0.9 factor holds for `TenPercentOff`, negative input is rejected regardless of strategy. Because the strategies are records/classes with trivial logic, no fixture mocking is needed — fakes over mocks, as Chapter 5 insists. The refactor is correct when adding an eleventh-percent promo means adding one type plus one test, and `checkout` never changes — Open/Closed bought at exactly one interface of indirection.

## Lab 7.3 — Pattern fit (30 minutes)

**Task.** For each scenario, select a pattern or explicitly choose *no pattern*:

1. An incompatible payment SDK must satisfy a domain port.
2. Two tax algorithms behind one stable calculation contract.
3. One fixed formatting function with a single caller.
4. Audit logging around a service method.
5. A producer whose events must reach multiple independent consumers.

**Debrief:** explain the cost of the pattern you chose and one reason *not* to use it.

### Lab 7.3 Answer Key

1. **Adapter** — the seam is exactly the definition; cost: a mapping layer that must be kept in sync; reason not to: if the SDK surface is already the port, you'd add a pass-through with no gain. 2. **Strategy** — variation behind a stable contract; cost: callers learn the contract; reason not to: if one algorithm is being retired next month, keep the conditional. 3. **No pattern** — one implementation, one caller: a function. This is the YAGNI trap; any framework here is the Lab 7.1 exporter again. 4. **Decorator** — cross-cutting behavior wrapping a stable contract; cost: wrapper ordering and stack trace noise; reason not to: if audit must be transactional with the write, do it at the persistence boundary instead. 5. **Observer / publish-subscribe** — producers shouldn't know consumers; cost: hidden ordering, retry and lifecycle semantics (Chapter 12.1 takes this seriously); reason not to: with one known consumer and an immediate answer needed, a plain call is honest.

The debrief scores *both* columns: a pattern named without its cost is cargo-culting; a rejection without a named force is fear of abstraction.

## Self-Check (tick before moving to Module 8)

```text
[ ] I can state what KISS/YAGNI buy and what they never waive.
[ ] My kata's contract tests run against every strategy, not each strategy's innards.
[ ] Every pattern I selected names the force, the cost, and one reason not to.
[ ] My decision note reads as a decision: attribute bought, cost paid, revisit trigger.
```
