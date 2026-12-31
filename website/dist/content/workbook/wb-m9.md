# Module 9 Labs — Cloud-Native Operations and Resilience (Field-Guide Extension)

**Outcome:** make deployment assumptions explicit and contain dependency failures with tested policy. Block C of the expansion — reading: Book Chapter 13; build-along: Tutorial Part 10.

## Lab 9.1 — Twelve-Factor audit (40 minutes)

**Task.** Review one application you own against the twelve factors (Book Ch. 13.1). Mark each factor **satisfied / partial / not applicable / failed**, with evidence. Do not award a pass based only on naming a technology.

### Lab 9.1 Answer Key (worked rows)

The evidence standard is the grade:

- *Config (factor 3):* "We use Consul" is a label. Pass looks like: `git grep -n "prod" src/config` returns nothing; every deploy-specific value resolves from the environment at boot, with a fail-fast list; secrets come from the platform store, not files, and never into logs. N/A is a legitimate answer where a factor doesn't bite (factor 7's port binding is trivially absorbed by a serverless runtime) — say so and name who owns it there instead.
- *Logs (factor 11):* pass = structured events on stdout/stderr the collector owns, including one trace/correlation id you can follow end-to-end in the dashboards, not a rotated file on the box.
- *Statelessness (factor 6):* pass = the answer to "kill an instance mid-request — what degrades and how long?" is written down and rehearsed (in-progress work either reschedules or visibly fails; durable state lives in a backing service).
- *Build/release/run (factor 5):* pass = one immutable artifact promoted between environments, so "works in staging" is a statement about config, not code.

A typical honest scorecard for a mid-size SaaS service lands near: 8 satisfied, 2 partial (dev/staging/prod drift; one-off admin scripts running against production databases by hand), 1 N/A, 1 failed. That distribution is a pass — the grade here is the evidence discipline, not a perfect twelve.

## Lab 9.2 — Failure policy (35 minutes)

**Task.** For one dependency call in your system, specify: deadline; retryability; retry budget; backoff/jitter; circuit-breaker behavior; fallback. Include a case where retry is **unsafe**.

### Lab 9.2 Answer Key (worked policy: payment-authorization call)

```text
Dependency      POST /authorizations (external PSP)
Deadline        1500 ms p99 target; hard client timeout 2000 ms (cancellation reaches the transport)
Retryable       connection errors, 502/503/504, timeouts — NOT 4xx, NOT 409
Retry budget    ≤ 3 attempts, ≤ 10 % of baseline traffic; then shed
Backoff         exponential, base 200 ms, jitter full; total wall clock ≤ deadline × attempts
Idempotency     Authorization-Idempotency-Key: <order intent id> — mandatory before any retry
Breaker         open on ≥ 50 % failures over 20 calls (min volume 10); half-open probe after 15 s
Fallback        queue for async processing; UI state "payment pending", never "failed"
Unretryable     402 card_declined — a fact, not a fault; retrying it is fraud-adjacent noise
```

The unsafe-retry case is the grade: without the idempotency key, retrying `POST /authorizations` is a double charge; with it, the PSP replays the original answer. Pair this with the recovery test from Ch. 13.3 — the policy is real only after a failure drill (Tutorial Part 10 injects it) and a dashboard that can see timeout rate, retry rate, breaker state, and fallback volume. If your system has no deadline on internal calls, that is Lab 9.2's first line: "what is our worst-case end-to-end latency when this dependency stalls at timeout × retries?"

## Lab 9.3 — Modular monolith or microservices? (40 minutes, paper)

**Task.** Compare two candidate boundaries in one of your systems using: deployment independence, data ownership, team topology, scaling profile, operational maturity, and failure isolation. State the measurable trigger that would justify extraction.

### Lab 9.3 Answer Key (framework, using release-cadence friction)

Score each criterion for the candidate boundary honestly — e.g. reporting (extract?) vs. checkout (extract?):

| Criterion | reporting | checkout |
| --- | --- | --- |
| Deployment independence wanted | High — daily dashboard churn blocks releases | Low — changes quarterly |
| Data ownership | Reads only; derives its own schema-free copies | Owns payment state — but shares the transactional store today |
| Team topology | Same three devs; no separate team | Shared platform team |
| Scaling profile | Bursty month-end reads | Flat; scale when orders scale (same curve as core) |
| Operational maturity | CI exists | CI + on-call + dashboards exist |
| Failure isolation value | High — month-end queries melt the core DB | Low — already transactionally coupled |

Verdict: keep both inside a modular monolith with enforced module boundaries (Chapter 8's lint discipline), *document the triggers*: promote reporting to a service when a second team owns it, or when month-end load forces separate DB scaling, or when its deploys block the core weekly for two consecutive sprints. Promote checkout only when payment compliance demands an isolation boundary or throughput separates from the core. A boundary that "is microservice-ready" (ports, schema, tests) but not yet extracted collects the benefits and pays none of the network/ops cost — which is the Ch. 12.3 invoice, and why "microservices are always more scalable" goes on the trainer's misconception matrix.

## Module 9 deliverable

One architecture decision record with context, decision, alternatives, consequences, **and a verification mechanism** — one dashboard metric or automated test that would detect drift from the decision. This ADR is a first-class candidate for the capstone extension (Student Guide, Part 6) and is graded on the Ch. 13.4 line: no verification, no governance.

## Self-Check (tick before the extension capstone)

```text
[ ] My 9.1 evidence would survive an auditor asking "show me".
[ ] My 9.2 names one operation where retry causes real harm, with the mitigation.
[ ] My 9.3 lists measurable extraction triggers, not vibes ("we'll need it someday").
[ ] My ADR names the artifact that detects drift from the decision.
```
