# Field Note 12 — Error Budgets Are Contracts

The most successful sentence in modern operations is not a tool or a dashboard; it is a policy: *when the budget is spent, feature launches freeze*. This note is about why that sentence works, what it costs, and how to write one that survives contact with a real organization — because an error budget that nobody enforces is a decoration, and one enforced thoughtlessly is a culture problem.

## The argument, stated plainly

A reliability target is a promise, and a promise needs two properties to be honest: it must be measurable, and it must have a consequence. "We aim for high availability" fails both. "99.9% of checkout requests succeed at the gateway, measured over 28 days; when the budget is exhausted, risky launches pause until it recovers" passes both. The number without the consequence is a wish; the consequence without the number is a decree.

The budget is also the only mechanism I know that resolves the oldest argument in software — stability versus speed — without a meeting. Both sides get exactly what they asked for, in arithmetic: engineers may ship freely while the budget holds; users get the reliability they were promised; and when the budget is gone, the freeze is mechanical, not political. Nobody has to win the argument; the number settles it.

## What a policy actually needs to say

A workable budget policy has five clauses, and shorter is better:

1. **The freeze triggers at 0% remaining** — launches pause, reliability work does not. Never freeze the fix.
2. **Escalation at 25% remaining** — the launcher and the SLO owner review the launch queue together; risky items wait, safe ones proceed.
3. **Recovery is by window, not by work** — the budget refills as the 28-day window slides; "we fixed it, unfreeze us" is not how arithmetic works.
4. **Renegotiation is allowed, on a schedule** — targets are reviewed quarterly against real usage, never mid-window. A target changed under fire is a target that will be changed again.
5. **Misses on the SLO and misses on the freeze are both reviewed** — a budget that is never spent is as suspicious as one that always is: it usually means the target is too loose, or the SLI is not at the user seam.

::: key The two failure modes of budgets in practice
Budgets fail in two directions. *The straw budget*: a target so loose (99.0% for checkout) that it never binds, kept loose to avoid the freeze. *The decoration budget*: a strict target with no enforcement, kept strict to look good. Both are discovered the same way — ask "when did this budget last change a decision?" If the answer is "never", you have one of the two.
:::

## The burn rate is the contract's early-warning clause

A budget is a monthly accounting; burn rate is its real-time telemetry. The multiwindow scheme from the SRE workbook deserves its reputation: page only when a short window (1 hour at 14.4×) *and* a long window agree, and brief spikes never wake anyone. The deeper point is cultural: the burn rate lets the on-call respond to the *trajectory* of the budget rather than to raw error counts that break on growth and noise. It is the difference between "we got paged a lot last month" and "we are consuming tomorrow's reliability at 6× the sustainable pace right now."

::: deep Budgets as contracts between teams
The sharpest use of error budgets is not within one team but between two: the platform team and its consumers. The platform publishes an SLO with a budget policy; consumers build against the *target*, not against the implementation; and when the platform spends its budget, the consumers know precisely what reliability they may plan around — and what to demand at the next review. This is a service contract expressed in arithmetic instead of adjectives, and it is why "SLO adoption" and "platform engineering" so often arrive together.
:::

*Reliability is not a feeling you maintain; it is a budget you spend. Write the contract down before the first incident, and the incident becomes a withdrawal instead of a crisis.*
