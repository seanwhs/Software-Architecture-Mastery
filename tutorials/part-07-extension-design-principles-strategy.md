# Part 07 — Extension Track: Design Principles and the Strategy Pattern (Four Languages)

> **Status:** Extension track (Parts 07–10) — aligned to the portal's Architecture Field Guide | **Active:** Part 07 | **Prerequisite track:** Parts 00–06 complete
> **Prerequisites:** TaskFlow Parts 03–04 (ports, use cases) · **Reading time:** 15 min · **Hands-on time:** 45 min

Parts 00–06 remain the implementation spine: the TaskFlow app in `app/` is what the portal embeds. This extension track deliberately steps outside TaskFlow and uses a small **order-processing** example so the same ideas translate cleanly into Python, JavaScript, C++, and Java — the four languages of the field guide (`/architecture`). The goal is transfer, not another TypeScript tutorial.

## The Target

A checkout flow where the discount rule started as one direct function, earned (only after a second *real* policy appeared) a small Strategy contract, and is covered by contract tests that run against every implementation. You will make the design simpler first, add the pattern second, and be able to state what the abstraction bought and cost in one paragraph — the field guide's "Design patterns" card, in your own words, with your own diff to prove it.

## The Concept

- **Simple first** (Book Ch. 11.1). Start with one discount rule and a direct function. No registry, no reflection, no six-hook interface — the YAGNI review from Ch. 11 applies to your own scaffold before it applies to anyone else's.
- **Abstract on evidence** (Book Ch. 11.3). A second *legitimate* discount policy is the classic trigger for Strategy: algorithms vary behind one stable contract. The field guide's pattern table names the watch-out for exactly this move: "a strategy hierarchy for one fixed algorithm" is over-engineering; two real algorithms is not.
- **The pattern is the same in four languages** (Ch. 11.4). The examples below make the point the book argues: the contract is the design decision; the syntax is local custom.

## The Implementation

### Step 07.1 — One rule, one function

```python
def discount(amount: float) -> float:
    return amount * 0.90  # ten percent promo, one source of truth

def checkout(amount: float) -> float:
    return discount(amount)
```

```javascript
const discount = (amount) => amount * 0.90;
const checkout = (amount) => discount(amount);
```

```cpp
double discount(double amount) { return amount * 0.90; }
double checkout(double amount) { return discount(amount); }
```

```java
static double discount(double amount) { return amount * 0.90; }
static double checkout(double amount) { return discount(amount); }
```

Write one test per language that pins the current behavior (`checkout(100) == 90`). Note what you did *not* build: no `DiscountStrategy` interface yet, no factory. There is nothing to substitute.

### Step 07.2 — A second real policy arrives

Product confirms: promo months get ten percent off; everything else pays full price — and holiday pricing is owned by a different team with its own change schedule. Now variation is real. Extract the contract and implement both policies (these are the field guide's snippets, extended with the identity case from Book Ch. 11.4):

```python
class NoDiscount:
    def apply(self, amount): return amount

class TenPercentOff:
    def apply(self, amount): return amount * 0.90

def checkout(amount: float, policy) -> float:
    return policy.apply(amount)
```

```javascript
const noDiscount  = { apply: amount => amount };
const tenPercentOff = { apply: amount => amount * 0.90 };
const checkout = (amount, policy) => policy.apply(amount);
```

```cpp
struct Discount {
  virtual ~Discount() = default;
  virtual double apply(double) const = 0;
};
struct NoDiscount final : Discount {          // identity must be *correct*, not absent
  double apply(double n) const override { return n; }
};
```

```java
interface Discount { double apply(double amount); }
record NoDiscount() implements Discount {
  public double apply(double amount) { return amount; }
}
```

Keep `checkout` (or its equivalent) *unchanged except for the injected parameter* — if adding a policy forced you to edit the pricing logic, redraw the seam.

### Step 07.3 — Contract tests, not per-implementation tests

One table-driven suite, run against every strategy: `NoDiscount` is the identity for 0, 100, 999.99; `TenPercentOff` multiplies by 0.9; inputs are never mutated. In C++ the suite takes a `Discount&` (and remember: virtual destructor on the base, or the containers own slices); in Python it asserts duck-typed `apply`; in Java it accepts any `Discount` implementation — that substitutability *is* the Liskov property of Ch. 2.3, exercised.

```python
def test_contract(policies):
    for p in policies:
        assert p.apply(0) == 0          # zero stays zero
        assert p.apply(100) <= 100      # discounts never raise the price
```

## The Verification

Answer in writing (it feeds Workbook Lab 7.3's debrief):

1. The checkout use case depends on the contract — adding a third discount policy should require **no edit** to checkout logic. Verify by adding `TwentyPercentOff` now; the diff is one class plus one table row.
2. Name the cost you just paid: one interface, one indirection per call, one more concept in reviews. Was it worth it *today*? Defend it in the two sentences a reviewer deserves.
3. Explain why a plugin registry, runtime discovery, or reflection-based lookup is **still unnecessary** — and exactly what evidence (how many implementations, what change pressure) would change your answer.

::: key
Extension parts grade like the trainer guide's Part 8 block: reasoning, correctness, evidence, proportionality. This part's minimum viable evidence is Step 07.3's contract table plus your two-sentence trade-off defence.
:::

> Next: Part 08 — event contracts and idempotent consumers.
