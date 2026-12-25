# Module 1 Labs — Principles and Coupling

## Lab 1.1 — SOLID Refactor Kata (30 minutes, laptop optional)

**Scenario.** You inherit `PricingService` in a payments codebase. Product, marketing and compliance all request changes to it — on different schedules, for different reasons. Refactor it so each concern has one home.

**The given code (abridged):**

```ts
export class PricingService {
  subtotal(items: Item[]) {
    let total = 0;
    for (const it of items) total += it.unitPrice * it.qty;
    return total;
  }
  applyDiscounts(total: number, customer: Customer, today = new Date()) {
    if (customer.tier === "gold" && today.getMonth() === 11) return total * 0.9;
    if (customer.signupYears >= 5) return total * 0.95;
    return total;
  }
  renderInvoice(order: Order): string {
    let lines = `INVOICE ${order.id}\nCustomer: ${order.customer.name}\n`;
    for (const it of order.items)
      lines += `${it.name} x${it.qty} @ ${it.unitPrice} = ${it.unitPrice * it.qty}\n`;
    lines += `TOTAL: ${order.total}\n**Thank you for your business**`;
    return lines;
  }
  emailInvoice(order: Order, smtp: SmtpClient) {
    smtp.send(order.customer.email, `Invoice ${order.id}`, this.renderInvoice(order));
  }
}
```

**Your task.** (a) List every distinct reason this class changes and the stakeholder behind it. (b) Propose the refactor: what stays, what moves, which seams (ports) you introduce, and how tests change. (c) Mark each move with the principle it exercises.

## Lab 1.1 Answer Key

(a) Four axes of change: pricing rules (product), discount policy (marketing), invoice rendering (finance/brand), delivery (compliance/ops). Four stakeholders in one file is the SRP smell in its textbook form.

(b)/(c) — the worked solution:

```ts
// 1) Discount policy becomes a strategy list — OCP + DIP
export interface DiscountPolicy { apply(total: Money, ctx: DiscountContext): Money; }
// GoldDecemberPolicy, LoyaltyPolicy — each tested alone; new policy = new class, no edits

// 2) Invoice rendering moves out of pricing entirely — SRP (finance owns it)
export interface InvoiceRenderer { render(order: Order): string; }
// TextInvoiceRenderer implements it; PricingService never formats again

// 3) Delivery moves behind a port — DIP + ISP (pricing depends on "publish", not SMTP)
export interface InvoicePublisher { publish(order: Order, rendered: string): void; }
// SmtpInvoicePublisher implements InvoicePublisher in infrastructure

// 4) Remaining core — one reason to change (pricing rules)
export class PricingService {
  constructor(private readonly discounts: DiscountPolicy[]) {}
  price(items: Item[], customer: Customer, clock: Clock): Money { … }
}
```

Test changes: pricing tests construct the service with stub policies and a `FixedClock` — no SMTP, no date flakiness, milliseconds; rendering tests run against `TextInvoiceRenderer` with a fake order; a composition test proves wiring. Every move is one principle: (1) OCP + DIP, (2) SRP, (3) DIP + ISP, (4) SRP result. Note what was deliberately **not** done: no abstract factory, no plugin registry — YAGNI, two policies do not need one.

## Lab 1.2 — Coupling Audit Worksheet (25 minutes, worksheet)

**The given module graph (fan-in = importers, fan-out = imports):**

| Module | fan-in | fan-out | weekly churn (commits) |
| --- | --- | --- | --- |
| `utils/date.ts` | 14 | 1 | 3 |
| `utils/constants.ts` | 22 | 0 | 1 |
| `checkout/pricing.ts` | 6 | 7 | 9 |
| `analytics/sender.ts` | 1 | 9 | 2 |
| `core/task-state.ts` | 11 | 0 | 4 |
| `reports/query-builder.ts` | 3 | 8 | 12 |

(a) Rank the modules for refactoring attention, highest priority first, and justify with a stated rule. (b) For `utils/date.ts`, propose the intervention. (c) Which two modules look like a lockstep-change pair even before git evidence, and what does that suggest?

## Lab 1.2 Answer Key

(a) The rule: **prioritise the pain axis — high fan-in combined with high fan-out and churn.** 1) `reports/query-builder.ts` (fan-in 3, fan-out 8, churn 12): it pulls everything and changes weekly; its instability radiates to consumers. 2) `checkout/pricing.ts` (6/7/9): moderate both directions plus churn — the Module 1.1 kata is its fix. `utils/date.ts` (14/1/3): high fan-in but low fan-out — stable, therefore valuable, not urgent; `analytics/sender.ts` (1/9): almost no one depends on it, so its fan-out is contained; `core/task-state.ts` (11/0/4) is the healthy core — high fan-in, low fan-out, exactly the target shape; `utils/constants.ts` is a stable leaf.

(b) For `utils/date.ts`: it is stable and depended-upon — protect it, do not churn it. Reduce its fan-in only if its API is too broad: split rarely-used helpers to a feature-owned `utils` so the 14 importers shrink to those needing the core date functions. Measure before/after; the goal is not zero fan-in but a focused API.

(c) `checkout/pricing.ts` and `reports/query-builder.ts` (both high fan-out, high churn) suggest lockstep co-change: features are probably calling through both for the same user journey — one boundary drawn in the wrong place, redrawing the seams (Chapter 4) rather than micro-optimising either module alone.

::: key
The audit's lesson: refactoring priority is fan-in × fan-out × churn, not "messiness". Stable high-value modules get protection, not rewrites — the Stability principle (depend towards stability) is why `core/task-state.ts` is the good citizen here.
:::
