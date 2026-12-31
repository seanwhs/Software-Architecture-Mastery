# Field Note 06 — Cost Is an Architecture Decision

There is a fiction that cost is finance's number and architecture is technology's number, and that a handoff happens somewhere between the design doc and the invoice. The fiction survives because the consequences are delayed: the chatty service, the hot standby nobody sized, the per-tenant analytics job that fans out across availability zones — all bill quietly, monthly, after the decision that created them has been forgotten. This note argues the opposite of the fiction: **the cloud bill is a lagging indicator of your architecture**, and the most expensive decisions you will make this year are already written down in design docs that priced nothing.

## The three burns that show up every time

In review after review, runaway spend concentrates in the same three shapes. Learn to see them at design time.

**Egress and chatty boundaries.** Every cross-zone hop, cross-region call and per-item API request is a line item with a multiplier. The microservices migration that moved one domain call across the network forty times per page view did not just add latency; it added a meter running on every render. The fix is architectural: co-locate what talks frequently, batch what cannot co-locate, cache what is stable, and treat "calls per user outcome" as a design metric as legitimate as p99.

**Idle capacity bought by fear.** Over-provisioning for a rainy day, staging environments that mirror production "just in case", GPU pools sized for the launch press release — all of it is a decision, and none of it is free. Capacity planning's discipline (target utilization at measured peak, not imagined peak; scale-to-zero for environments nobody uses overnight) exists precisely to make the fear explicit and priced, so the risk decision is a choice instead of an accident.

**The per-unit trap.** The most dangerous burns are proportional to success. A free tier with no per-user admission control is a denial-of-wallet vulnerability; an AI feature whose cost per answer is unmeasured will scale its spend with its popularity; a "simple" nightly job that reads every tenant's data bills like the product itself. The Polyphonic case study in this portal (the free-tier firehose) is the canonical shape: every dashboard green, five months of runway gone.

::: key Unit cost is an SLO
Pick the unit that matters — cost per order, per tenant, per 1,000 tokens, per successfully dispatched delivery — and give it the same treatment as latency: dashboarded, alerted on budget breach, reviewed in design docs. A cost-per-unit regression is an architectural incident, even when every technical SLO is green. Teams that adopt this find the "why did the bill double" meeting becomes a ten-minute lookup instead of a two-week archaeology.
:::

## Pricing a design doc: the five-line section that pays for itself

Every design document deserves a cost section, and it does not need to be long. Five lines, honestly filled:

1. **The unit and its current cost.** "Today: €0.004 per checkout. This design: €0.005 per checkout (+25%) because reservation checks add a cross-service call."
2. **The scaling shape.** "Cost grows linearly with catalog size until the search index shards at ~10M SKUs; then step up."
3. **The fixed lines it adds or removes.** Standby clusters, environments, licenses — the part that bills whether or not anyone uses it.
4. **The exit price.** If this locks us to a provider or a data format, what would moving cost later? (Deliberate lock-in can be a bargain; accidental lock-in is just a debt.)
5. **The cheapest acceptable alternative.** Always name the boring version — it anchors the discussion and sometimes wins.

::: deep The katas of cost: three questions that catch most waste
When reviewing any design, ask: *What is the most expensive single thing this design does per unit of user value, and did anyone measure it?* Then: *What part of this bills even when traffic is zero?* Then: *Which line item grows fastest if we succeed?* You do not need FinOps tooling to run these three questions — you need them asked before the merge, not after the invoice.
:::

## Where AI changes the ledger

Model-backed features make this note urgent rather than theoretical. Inference is a per-request marginal cost with real physics under it (tokens, latency tiers, GPU capacity), which makes AI features the first cost model many teams have met that behaves like manufacturing rather than like software. The architectural responses are now standard: meter at the gateway per feature, cache semantically so identical questions do not re-bill, tier models by task difficulty, budget per feature with alarms, and put cost-per-answer on the same dashboard as latency and error rate. The field guide's `cost-architecture`, `llm-gateway` and `inference-serving` topics carry the mechanics; the principle is the same one this note has carried since the first cloud bills: **make the cost visible where the decision is made.**

::: applied The thirty-minute cost audit
Take one service you own. Pull its top three line items (compute, storage, transfer). Attribute each to a design decision (this cluster exists because of X; this transfer happens because Y chats with Z). Find the one line item you could halve with a design change rather than a negotiation. That is your next ADR. Doing this quarterly costs half a day and routinely finds more than any week of spot-instance tuning.
:::

The reframe, in one sentence: **cost is not the tax you pay for architecture; it is the receipt that shows which architecture you actually built.** Read the receipt early, price it in the doc, and the bill stops being a surprise.

## Sources and further reading

- FinOps Foundation practice areas — unit economics, tagging and showback/chargeback models.
- DORA research programs (2024–2025) — delivery performance's operational cost correlates.
- This portal's Toolbox (availability, queueing, cache AMAT, sharding) and the `cost-architecture` field-guide topic; the **Free-Tier Firehose** and **Frozen Platform** case studies.
