# Field Note 02 — Latency Is a Feature

Latency is not a performance metric. It is a product feature, with the same properties as any feature: users perceive it, competitors differentiate on it, and regressions cost adoption. The difference is that latency is built by a thousand small decisions rather than one epic — which is why it belongs in architecture reviews, not just in performance sprints.

## The perception ladder

::: key What users actually feel
Research on interaction perception (Nielsen's foundational work, refined by many since) converges on three thresholds: changes under ~100ms feel instantaneous; a continuous interaction above ~1s interrupts the flow of thought; anything above ~10s loses attention entirely. Between those anchors sits the entire craft of latency engineering — and the ladder is *perceived* latency, which includes what the interface does while waiting.
:::

The architectural consequence: you do not optimize "the average request". You optimize specific moments — the search keystroke, the checkout button, the first paint after login — and for each moment you choose one of four strategies:

1. **Make it fast** — the honest work: better algorithms, fewer round trips, caching with a staleness budget.
2. **Make it appear fast** — optimistic UI, skeletons, prefetch on intent. Legitimate, but it is *distribution* of waiting, not elimination; the tail still bites.
3. **Make it partial** — stream early results; show something true before everything is true.
4. **Make it bounded** — an explicit deadline with a defined failure experience. A fast, honest "this took too long" beats a 45-second spinner.

## p99 is the product; the average is a hallucination

::: deep Why averages mislead
Latency distributions are heavy-tailed: a service with a 20ms average can serve 1% of requests at 2 seconds, and 1% of a busy endpoint's traffic is an outage-shaped number of users. Percentiles are not vanity statistics; they are the difference between "the system is healthy" and "one in a hundred users is having a bad time, and on our scale that is a school's worth of people".
:::

The essential arithmetic:

- **Tail at the edge compounds.** A page composed of four sequential calls, each with p99 = 100ms, has a page-level p99 near 400ms. Sequential dependencies multiply tail risk.
- **Retries save and distort.** A retry hides a blip in the average and doubles tail load. Retry budgets exist to keep that trade honest.
- **Coordinated omission makes load tests lie.** If the test harness sends a request, waits for the response, then sends the next, it never *experiences* the queue it creates. Measure from the intended send time, not the actual one.

## Where latency budgets live in the design

Every architectural choice is a latency choice. A short ledger of the classics:

| Decision | Typical latency cost | Budget mechanism |
| --- | --- | --- |
| Extra network hop (gateway, BFF) | +0.5–5ms in-region, +100ms+ cross-region | Co-locate; make the hop earn its cost |
| Cache layer | −90% reads if warm; +staleness risk | Define the freshness budget alongside the hit ratio |
| Synchronous fan-out (3 services) | max(services) + retry amplification | Prefer partial results; parallelize; deadline-propagate |
| Queue in the write path | +poll interval, removes synchronous failure | State the end-to-end expectation in the UI |
| Strong consistency across regions | +100ms+ per write | Restrict to the invariant's true scope |

::: key The budgeting habit that changes teams
Give every user-facing moment a number: *checkout quote ≤ 300ms at p99, 3× current peak*. Then every PR that touches the path is measured against it in CI (a load test or a recorded-request replay). The number converts "it feels slow" from a support ticket into a regression with an owner — the same fitness-function habit Chapter 7 applies to boundaries and bundle size.
:::

## The failure mode nobody budgets: the self-inflicted storm

The Retry Storm case in the case-study library is the canonical latency-governance failure: three layers each retrying with no jitter turned a 90-second dependency brownout into a three-hour outage. The architectural antidote is boring and non-negotiable:

- One retry owner per hop, with a budget (≈10–20% of traffic).
- Timeouts tighter at the edge than at the dependency (deadline propagation).
- Load shedding before queue growth: a 503 in 2ms recovers; a 30s hang cascades.

::: applied Exercise: the latency walk
Pick one user moment that matters. Walk its full path with a stopwatch: client, network, each hop, each cache, the database. Write the actual milliseconds next to each step. Then write the budget for the whole moment and mark every step that is *unowned* — no one has considered it. Those unowned steps are where your p99 actually lives. Bring the walk to your next design review; it is the most persuasive slide an architect can draw.
:::

*Next in this series:* Field Note 03 — Postmortems Without Blame.
