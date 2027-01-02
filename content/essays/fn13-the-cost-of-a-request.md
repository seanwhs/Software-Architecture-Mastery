# Field Note 13 — The Cost of a Request

Somewhere in your system is a request that costs more than anyone admits. It might be the admin export that reads every tenant's data; the AI feature that bills per token with no ceiling; the report that crosses availability zones four times because two teams sized their caches independently. None of these show up in the architecture diagram. All of them show up on the invoice — after the decision that created them has been forgotten. This note is the operations companion to Field Note 06: that note argued cost belongs in design reviews; this one argues the bill belongs in the incident channel, because a cost surprise is an outage of the budget, and it deserves the same craft.

## Unit economics is a latency budget for money

The design-half of the discipline learned to express quality attributes as budgets: latency budgets per path, bundle budgets per route. The run-half's equivalent is unit economics — cost per unit of business (per request, per tenant, per order, per successfully delivered thing). The moment you pick the unit and measure it, three things become visible that totals hide forever: which features are the expensive ones (usually not the ones finance suspects), how cost scales with success (the per-unit trap), and what each architectural change did to the bill (the regression you can now review like a p99 regression).

The shares matter as much as the total. A bill that is 70% fixed cost (clusters, control planes, licenses) consolidates with scale; a bill that is 70% compute will not get cheaper with scale, only bigger; a bill heavy in egress is telling you your topology is chattier than your design intended. Finance can total the columns; only architecture can read them.

::: key The growth alarm beats the budget alert
Absolute spend alerts fire on success and get tuned into silence. The alarm that earns its keep is on *growth rate*: a 3× month-over-month jump on any tagged line is an architecture signal, even when the absolute number is small — because at small scale it is cheap to fix, and the fix is usually a design change (cap the output, batch the reads, co-locate the data), not a negotiation with a vendor. Every sourced incident in this portal's Field Ops wing had a cheaper week-one version of its problem.
:::

## Cost incidents have timelines too

Treat a cost surprise like an incident, because it is one. The timeline of the 3× invoice in this portal's case library is typical: the expensive feature shipped in week 1 with no meter; the "temporary" full regeneration shipped in week 2; the gap was invisible until the invoice landed in week 4; attribution took another week because nothing was tagged. Eight weeks, of which the fix itself took two. The postmortem lesson generalizes: *the cost of attribution is paid either upfront in tagging, or back with interest at month-end.* FinOps calls this the Inform phase — showback before chargeback — and it is the same principle as observability for reliability: you cannot mitigate what you cannot attribute.

::: deep The commitment trap
Reserved pricing is where cost architecture meets capacity planning, and teams get it wrong in both directions. Commit to the peak and you pay for the rainy day twice; commit to nothing and the floor — the load that never leaves — bills at the most expensive rate forever. The rule: commitments follow the *stable baseline*, and the tail rides on burst and spot pricing. The floor is measurable (that is what unit economics are for); the peak is a forecast. Never commit a forecast.
:::

*The request that nobody can price is the request nobody owns. Price the unit, tag the spend, alarm on growth — and the bill becomes a design document that updates daily.*
