# Module 4 Labs — Scaling, Caching and Async

## Lab 4.1 — Capacity Estimation Worksheet (25 minutes, worksheet)

Estimate from the stated assumptions; state every additional assumption you add. Round numbers are correct — the discipline is the goal, not the digits. (All numbers are illustrative teaching values.)

1. A feed endpoint serves 5,000 req/s; each response is 8 KB. Estimate egress bandwidth in MB/s and in Gb/s.
2. A write path ingests 2.5M events/day with a 6× peak-to-average ratio. Estimate average and peak events/s.
3. Each feed request needs 4 item lookups; item lookups cost 0.8 ms at the store. Estimate the store-side QPS and whether one 4-core worker (2,000 simple lookups/s per core) suffices at the peak from (2).
4. You add a cache with a 70% hit rate in front of the lookups. Recompute store-side QPS.
5. Your p95 latency budget is 200 ms; the chain is CDN (5 ms) → gateway (10 ms) → service (compute 40 ms) → lookups. From (4), what is the remaining budget for the lookup tier, and does it fit?

### Answer Key

1. 5,000 × 8 KB = 40,000 KB/s ≈ **39 MB/s ≈ 312 Mb/s** egress (before protocol overhead). Assumption: responses are uncompressible at 8 KB; gzip halves it in practice.
2. 2.5M / 86,400 s ≈ **29 writes/s average; peak ≈ 6 × 29 ≈ 173 writes/s**. Assumption: events arrive evenly within the peak window — bursts inside the peak need queue buffering.
3. Peak write path is separate from the read path; for the read side: 5,000 req/s × 4 lookups = **20,000 lookups/s**. One worker at 4 × 2,000 = 8,000 lookups/s → **does not suffice**; need ≈ 20,000/8,000 → **3 workers** (headroom → 4). Note the two units are different: QPS (requests) vs lookups/s (store operations).
4. 70% cache hit → store sees 30%: **≈ 6,000 lookups/s** → 2 workers suffice with headroom; note the cache also changes the latency profile (0.1 ms hits vs 0.8 ms misses).
5. Remaining = 200 − 5 − 10 − 40 = **145 ms** for the lookup tier. At 4 lookups with 70% hits: expected ≈ 4 × (0.7 × 0.1 + 0.3 × 0.8) ≈ 1.2 ms compute + network hops — fits comfortably; the honest answer also states what is *not* in the budget: serialisation of the 4 lookups, retries, and tail amplification (4 sequential lookups with 1% tails each compound).

::: key
Every estimate above ends in an assumption and a decision. The digits are scaffolding; the auditable habit — assumptions declared, units separated, peaks separated from averages, tails separated from means — is what reviews and worksheets actually grade.
:::

## Lab 4.2 — Cache Design Worksheet (30 minutes, worksheet)

**Scenario.** The reporting service's aggregate query costs 80 ms at origin. The business allows **60 s staleness** on the report. Traffic: 50 req/s steady, 400 req/s during the 9:00 rush. Origin is fragile: above 150 concurrent requests it degrades.

(a) Propose TTL, coalescing, jitter and the degradation contract. (b) Simulate the 9:00 rush without coalescing: if the TTL expires at 9:00:00 and 40 requests arrive in the same 200 ms window, how many origin fetches fire? (c) With single-flight coalescing? (d) Write the fitness function for this design (rule, threshold, failure action). (e) The staleness budget halves to 30 s — what changes?

### Answer Key

(a) **TTL 45 s** (inside the 60 s budget, headroom for propagation), **±10% jitter** (40.5–49.5 s), **single-flight coalescing** (one origin fetch per key per miss window), **degradation contract**: on origin failure serve the stale value flagged "as of hh:mm" while within the 60 s budget; fail fast 503 beyond it; no infinite timeouts (origin timeout 2 s, one retry only on idempotent GET).

(b) Without coalescing, all 40 requests miss together → **40 concurrent origin fetches** — right at the degradation edge, repeated at every TTL expiry; this is the stampede pattern of Pitfall Lab P4.

(c) With single-flight: **1 origin fetch**, 39 requests served from the in-flight promise; worst-case origin concurrency = 1 per expiring key.

(d) Fitness functions: 1) *Load test*: at 400 req/s with a cold-then-expiring cache, origin RPS must stay ≤ 5% of client RPS; threshold: ≤ 20 origin req/s; failure: red build on the nightly perf run. 2) *Unit*: a test fires 10 concurrent gets at a missing key; the origin fetch mock must record **exactly one** call; failure: red CI. 3) *Policy*: every cacheable endpoint config must declare `stalenessBudget`; a lint-style config test fails when missing; failure: red CI.

(e) TTL halves to ≈ 25 s (jitter 22.5–27.5 s); hit rate drops and origin RPS roughly doubles — recheck the 150-concurrency edge; if the budget no longer fits, the correct move is **not** a bigger TTL (that would violate the budget) but making the origin cheaper (precomputed aggregate, smaller payload) — the slider's other end.

## Module 4 Debug Challenge (15 minutes)

In staging, the checkout occasionally shows a price from an older promotion, and at 2 a.m. a deploy triggers 5 minutes of slow checkouts. Diagnose with the course's instruments and prescribe the fix set.

### Answer Key

Diagnosis: cached price responses with a TTL longer than the promotion-invalidation story (stale promotions) **and** a synchronized-expiry stampede — a deploy restarting services flushes caches at once, so all keys re-fetch simultaneously at boot (the 2 a.m. slowness). Instruments: staleness budget per endpoint (Chapter 6.3), single-flight + jitter, and event-driven invalidation on promotion change rather than TTL-only. Fix set: declare the staleness budget; add coalescing and jitter; publish an invalidation event on promotion updates; deploy with cache-warm probes instead of cold flushes; add the two fitness functions from Lab 4.2(d) so the fix is guarded.
