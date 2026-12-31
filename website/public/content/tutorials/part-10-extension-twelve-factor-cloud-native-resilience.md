# Part 10 — Extension Track: Twelve-Factor, Cloud-Native Delivery, and Resilience

> **Status:** Extension track (Parts 07–10) — series capstone of the field-guide track | **Completed:** Parts 00–09 | **Active:** Part 10
> **Prerequisites:** Part 06 (deployment spine) · Book Ch. 13 · **Reading time:** 20 min · **Hands-on time:** 60 min

## The Target

Your order-service (from Parts 08–09) runs with its deployment assumptions written down, not implied: configuration from the environment, an explicit dependency manifest, build/release/run separated, logs on stdout, durable state externalized, health and graceful shutdown wired, and a dependency that fails on cue — with a tested policy covering timeout, repeat failure, recovery, and stale data.

## The Concept

- **The Twelve Factors are prompts, not a uniform** (Book Ch. 13.1). TaskFlow's Part 06 already made the portal contract explicit (`VITE_BASE`, 404 fallback, `npm ci` lockfiles — factors 2, 5, 10 in miniature). This part applies the remaining factors to a *service*.
- **Cloud-native is an operating model** (Ch. 13.2): repeatable builds, declarative infrastructure, observable runtime, tested recovery. Containers and Kubernetes are implementation choices on top; "we deploy a VM with rsync and rehearse the restore quarterly" can be more cloud-native than an undifferentiated-cluster Kubernetes that nobody can debug.
- **Resilience is a policy with numbers** (Ch. 13.3): every cross-boundary call carries deadline, retryability, budget, breaker, fallback — and one artifact that proves it (Lab 9.2's format).

## The Implementation

### Step 10.1 — Configuration and dependencies out of source

Grep your service for environment names: `grep -RniE "prod|staging|localhost" src/` must return code, never config. Deploy-specific values come from the environment or a managed config system, validated at boot — fail fast on a missing secret (the Python/JavaScript pair; C++ std::getenv or Java System.getenv check identically):

```python
import os
DATABASE_URL = os.environ["DATABASE_URL"]          # KeyError = honest boot failure
PORT = int(os.getenv("PORT", "8000"))
```

```javascript
const config = {
  databaseUrl: process.env.DATABASE_URL,           // validate shape before listening
  port: Number(process.env.PORT ?? 3000),
};
if (!config.databaseUrl) throw new Error("DATABASE_URL is required");
```

Factor 2: dependencies declared (`pyproject.toml` / `package.json` / CMake `find_package` / Maven), not "it's installed on the build server."

### Step 10.2 — Build, release, run — separated and named

One artifact per release: docker build produces an immutable digest (or a signed tarball; the mechanism is negotiable, the immutability is not); releases pin config to the build; run boots with zero mutation. Write down the three commands that produce, promote, and roll back — the rollback line is the one teams discover they don't have *at 2 a.m.*

### Step 10.3 — Logs as streams; state externalized; graceful shutdown

Structured logs to stdout ("event" fields the collector indexes; no files inside the container), a readiness and liveness behavior distinct (ready = dependencies answered), and graceful termination: stop accepting → drain in-flight with a deadline → exit. TaskFlow's iframe teardown in Part 05 is the toy version; here the platform sends the signal and your dashboard shows the drain completing.

### Step 10.4 — A deadline on every remote call

```javascript
const res = await fetch(`${INVENTORY_URL}/reservations`, {
  method: "POST",
  body: JSON.stringify({ orderId }),
  signal: AbortSignal.timeout(2000),   // caller wins: "unavailable" in 2 s
});
```

```python
r = requests.post(INVENTORY_URL + "/reservations", json={"orderId": order_id}, timeout=2)
```

Ask: worst case = timeout × retries × every call in the path. Put the product on the whiteboard before anyone says "it retried fine in staging."

### Step 10.5 — Retry only what is transient; bound the retry

```python
def call(op, attempts=3, budget=RetryBudget(capacity=0.10)):   # ≤10 % of traffic retries
    for n in range(attempts):
        if not budget.take():
            raise Shed()                       # load shed, do not amplify
        try:
            return op()
        except TransientError:
            if n == attempts - 1:
                raise
            sleep_with_full_jitter(0.2 * 2 ** n)
```

Never retry: 4xx with meaning (declined payment), non-idempotent writes without a provider key (Part 08). A circuit breaker wraps the whole thing: open after sustained failures, half-open probes, and a metric that *shows* its state or it is folklore.

### Step 10.6 — A fallback, then break it on purpose

Define degradation: cache the last summary (marked stale), queue payment processing ("pending" ≠ "failed"), serve the read replica when the primary fails. Then inject: a chaos script sleeps the inventory endpoint 4 s → the deadline fires, retry budget caps the storm, breaker opens, fallback serves stale with freshness visible, dashboard shows all four. Document the recovery path and time — the trainer guide's Block C drills this live.

## The Verification

The extension track closes with four sentences you can defend, artifact each:

- **Timeout:** what callers experience at p99 and hard cap; the metric proving it.
- **Repeated failure:** breaker open state, what is served, what is shed; the injection test.
- **Recovery:** half-open behavior and full-recovery evidence; the drill timestamp.
- **Stale data:** exact staleness budget per read and how the UI states it; the freshness field from Part 09.

And the habit this track exists to build, from the field guide's own footnote: never equate containers, Kubernetes, or any vendor badge with cloud-native architecture — the badge buys options, the drill buys resilience.

::: key
Parts 07–10 complete the curriculum alignment: Book Ch. 11–13 ↔ Workbook Modules 7–9 ↔ field guide `/architecture` ↔ Student Guide Part 6 extension sequence. The taskflow spine (Parts 00–06) is untouched — that is still the app you ship in the capstone; this track is the judgement you demonstrate around it.
:::
