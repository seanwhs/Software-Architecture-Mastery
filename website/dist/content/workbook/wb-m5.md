# Module 5 Labs — Governance

## Lab 5.1 — ADR Writing Lab (30 minutes, worksheet)

**Scenario.** Your team must decide: the new notifications feature sends email through (A) a direct SMTP client inside the service, (B) a notifications port with two adapters (SMTP now, provider API later), or (C) a queue + worker owned by another team. Latency is irrelevant (emails may lag minutes); auditability matters (compliance asks "who was emailed and when" annually); the team is four engineers.

(a) Write the full ADR for your choice in the four-part format, including the enforcement line. (b) Write the two-sentence summary you would give a non-technical stakeholder. (c) List what would make you supersede this ADR within a year.

### Answer Key

(a) Model ADR (choosing B — the defensible middle for a four-engineer team):

```text
ADR-011 — Notifications send via a NotificationsPort, SMTP adapter first
Status: Proposed → Accepted
Date: 2026-02-17

Context
  Compliance requires an auditable record of every email (who, when, what).
  Email latency is unconstrained; delivery reliability is not (audit gap = finding).
  Team of four; a queue+worker service is a second system to own (ADR-009 rejected
  a second service in this domain for now).

Decision
  The application core defines NotificationsPort { send(cmd): void; };
  an SmtpNotificationsAdapter implements it today with a transactional
  outbox table written in the same transaction as the triggering use case
  (audit record + delivery intent in one place).
  Adapter lives in infrastructure/; suppressions require an ADR reference.

Consequences
  + Audit trail exists before compliance asks for it.
  + Provider-API swap later touches one adapter, not the core.
  - Outbox poller is a small new moving part (every 30 s, idempotent).
  - No queue yet: bursts rely on the poller's batch size; revisit at 10× volume.
Enforced by
  boundaries rule "application may import infrastructure only via ports.ts"
  (FR-6) + a contract test asserting every send() writes one outbox row.
```

(b) Stakeholder summary: "Every email we send is recorded in the same place as the action that triggered it, so our annual audit question is answered by one query. If we change email vendors later, we change one component — the product is unaffected."

(c) Supersede triggers: volume grows 10× (poller becomes a queue+worker — new ADR referencing this one); compliance demands vendor-managed archival (port gains a second adapter rather than a rewrite); the service splits into two deployables.

## Lab 5.2 — Fitness Function Lab (25 minutes, laptop recommended)

Translate these three rules into fitness functions with rule, threshold, failure action, and instrument choice:

1. "Domain code never imports infrastructure."
2. "The web bundle stays under 4 MB total JavaScript."
3. "Every adapter implementing TaskRepository passes the contract suite."

### Answer Key

1. **Instrument: eslint-plugin-boundaries element-types rule** (lint, not a graph test — it runs in the IDE as well as CI, the property is import-shaped). Rule: `domain` element type has an empty allow list. Threshold: zero violations, zero suppressions without an ADR reference. Failure action: red build, merge blocked; suppression audit runs monthly (a metric, not a gate).
2. **Instrument: build-time budget check** (property is bundle-shaped; the portal ships `checks/check-bundle-budget.mjs`). Rule: total JS across built assets ≤ 4 MB (per-file ≤ 2 MB). Threshold: hard fail over budget, warn at 80%. Failure action: red build; a budget raise requires an ADR (it is a user-experience decision, not a config tweak).
3. **Instrument: contract test suite over the port** (property is behavioural equivalence). Rule: `repositories.contract.test.ts` runs against every adapter class registered in the adapter manifest. Threshold: 100% of registered adapters, 100% suite green. Failure action: red CI; adding an adapter without registering it is caught by a manifest-completeness check (every exported class matching `*TaskRepository` must appear in the manifest).

## Challenge 5.3 — Strangler Migration Plan (40 minutes, worksheet)

**Scenario.** A 12-module layered monolith (`controllers/ services/ repositories/ utils/`) must become a modular core (domain/application/infrastructure per feature) while shipping weekly. Four violations exist per week today, all invisible until review. Produce the migration plan: the five moves in order, what ships after each, and the drift-table success measure.

### Answer Key

**Move 1 — Draw the seams (ships immediately, no behaviour change).** Declare element types over the existing tree (`controller`, `service`, `repository`, `utils` first, adding `feature-*` as slices form). Run the rule warning-only; the report becomes the baseline drift table: 4 violations/week, fan-in/fan-out top-5, cycle count. **Move 2 — Protect the target (ships with Move 1's report).** The new structure's rule becomes blocking for *new* code: any change touching a `feature-*` file must keep that feature's boundaries clean; legacy paths stay grandfathered warnings. Violation rate stops rising — the gap stops growing. **Move 3 — Extract the easiest slice (ships in week 2).** One cohesive feature (notifications: small, low-traffic) becomes `feature-notifications/` with its own domain/application/infrastructure, behind its tests; its old service delegates or dies. Ships with its contract tests. **Move 4 — Shift callers by capability (ships weekly, one slice each).** Route each capability's callers to the new home — imports update, old service methods delete behind dead-code detection; every merge is one feature, reversible by revert. **Move 5 — Retire in public (ships as the last merge).** When the old `services/` folder is empty, delete it; the drift table shows legacy violations at zero and the lint config drops the grandfathered patterns.

**Success measure (drift table):** legacy violations monotonic non-increasing week-over-week; `feature-*` violations at zero from Move 2 onward; cycle count 0; fan-out of the former god-services trending to zero as callers move. **No freeze occurred** — feature work continued in the same weeks; that is the strangler property and the pass condition of this challenge.

::: key
Governance labs share one shape: every artefact names its rule, its threshold, its failure action, and its instrument. If your migration plan cannot be checked from a table anyone can read in a minute, it is a wish, not a plan.
:::
