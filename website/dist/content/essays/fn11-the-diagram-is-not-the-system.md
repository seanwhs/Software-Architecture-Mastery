# Field Note 11 — The Diagram Is Not the System

Every architecture diagram is a hypothesis. The boxes are intentions, the arrows are hopes, and the gaps between them — the retries nobody drew, the queue that silently grows, the dependency that shares a rack with its own backup — are where the system actually lives. The fiction survives because diagrams are cheap to draw and expensive to falsify. This note argues that the run-half of architecture — SLOs, incidents, capacity, cost — is not a separate discipline bolted onto design. It is the experiment phase of the same discipline, and the diagram that has survived a year of production is the only one worth keeping.

## The two half-lives of a decision

An architecture decision has two half-lives. The first is design-time: the trade-off is argued, priced, recorded in an ADR, and reviewed. The second is run-time: the same decision is paid for in latency percentiles, error budgets, pager volume and invoices. Most teams invest heavily in the first and improvise the second — then discover at incident review that the design-time reasoning was right about the mechanism and wrong about the world. The cache that was sized for the average tenant; the failover that was rehearsed on staging traffic; the backfill that was tested on ten thousand rows and ran against ten million. The world is the test environment that does not flatter you.

The consequence is not that design-time work is wasted. It is that a design decision is not *made* at design time — it is *staked*. Production confirms or adjusts the stake. A team that treats the diagram as the system treats every incident as a betrayal ("this shouldn't happen"); a team that treats the diagram as a hypothesis treats every incident as evidence ("now we know the knee is at 70%, not 85%").

::: key The diagram's residency test
A useful ritual: once a quarter, take the current architecture diagram and mark every box with the last date a *production signal* confirmed it — an SLO measured, a failover exercised, a cost meter read. Boxes with stale or missing dates are the hypothesis debt. They are usually where the next incident lives.
:::

## What the run-half adds to the vocabulary

Design-time architecture gave us quality attributes, patterns and trade-off analysis. Run-time architecture adds a complementary set, and it is worth noticing how differently these are measured:

- **SLOs are the quality attributes that survived contact with users.** "Modifiability" is argued in reviews; availability and latency are measured at the gateway. An SLO is what a quality attribute looks like when it has been made falsifiable.
- **The error budget is the trade-off analysis that runs itself.** Instead of re-arguing "stability versus speed" in every planning meeting, the budget converts the argument into arithmetic: spend it and freeze launches, save it and ship.
- **The incident timeline is the architecture's honest autobiography.** The scribe log records what the system *did*, not what the diagram *said* — and the gap between the two is the most valuable artifact a postmortem produces.
- **The bill is the load test that never ends.** Unit economics reveal scaling behavior with a precision load tests rarely achieve, because production sends the traffic shapes you did not simulate.

::: deep The strategy question each half answers
Design-time architecture answers: *what should we build, and what will it cost us to change?* Run-time architecture answers: *what did we actually build, and what is it costing us to run?* Organizations that only fund the first discover that their architecture documents describe a system that no longer exists — and that nobody noticed, because nobody was measuring.
:::

## The wing in this portal

The Field Ops wing (and Chapter 14 of the book) exists to teach this half with the same rigor the design-half has always had: sourced incidents instead of folklore, error-budget arithmetic instead of vibes, queueing math instead of gut feel, and a postmortem craft that retires risk instead of assigning blame. The twelve sourced incidents in the wing share one property worth naming: in every one, the diagram said the system was safe. In every one, production disagreed — and the organizations that thrived were the ones that treated the disagreement as information, updated the diagram, and rehearsed the fix.

*The diagram is not the system. It is the system's proposal. Production is the review.*
