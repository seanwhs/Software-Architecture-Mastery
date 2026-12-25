# Module 2 Labs — Composition, State and Boundaries

## Lab 2.1 — Boundaries Ruleset Authoring (30 minutes, laptop recommended)

**Scenario.** A codebase has grown four element kinds and one bad habit:

```text
src/
├── features/
│   ├── checkout/      (checkout UI + logic + api calls)
│   │   ├── index.ts        (public API: CheckoutPage, useCheckout)
│   │   ├── internals/…     (components, hooks — private)
│   ├── analytics/     (analytics UI + tracking hooks)
│   │   ├── index.ts
│   │   ├── internals/useTracker.ts
│   ├── profile/
│   │   ├── index.ts
│   │   ├── internals/…
├── shared/
│   ├── api/           (fetch wrapper)
│   ├── ui/            (design-system components)
│   └── public.ts      (declared public surface of shared)
└── app/               (routing, providers, composition root)
```

**The observed violations:** checkout imports `analytics/internals/useTracker`; analytics imports `shared/ui/Button` directly (fine?) but also `features/checkout/internals/CartBadge` (to badge its panel); `shared` modules import `features/profile` for a "user greeting" string.

**Your task.** (a) Write the element types (pattern per type, with capture groups if needed). (b) Write the dependency policy covering app, features, shared, and the internals question (hint: use the `capture` + pattern rules so internals are a distinct element). (c) Say which observed violation each rule catches, and which import is actually legal under your policy (justify).

## Lab 2.1 Answer Key

(a)/(b) — a complete, working policy:

```js
settings: {
  "boundaries/elements": [
    { type: "app",       pattern: "src/app/**" },
    { type: "feature",   pattern: "src/features/*/**", capture: ["feature"] },
    { type: "feature-internals", pattern: "src/features/*/internals/**", capture: ["feature"] },
    { type: "shared",    pattern: "src/shared/*/**", capture: ["group"] },
    { type: "shared-public", pattern: "src/shared/public.ts" },
  ],
  "boundaries/include": ["src/**/*.{ts,tsx}"],
},
rules: {
  "boundaries/element-types": [2, {
    default: "disallow",                       // deny by default; allow explicitly
    rules: [
      { from: "app", allow: ["feature", "shared-public"] },
      { from: "feature", allow: ["shared-public"] },
      { from: "feature", disallow: [{ feature: "*" }] },          // no cross-feature imports at all
      { from: "feature-internals", allow: ["shared-public"] },
      { from: "shared-public", allow: ["shared"] },               // public surface re-exports shared/*
      { from: "shared", allow: ["shared"] },                      // shared must not import features
    ],
  }],
}
```

(c) Violations caught: checkout→analytics internals is caught by the cross-feature disallow (and would be even if analytics internals were not a separate element, because features may import only shared-public); analytics→checkout CartBadge caught by the same rule — the remediation is either an event ("cart-updated") or a promoted shared badge; shared→profile caught by shared's allow-list (it may import only other shared modules). Legal import: analytics→`shared/ui/Button` — legal **only as re-exported through `shared/public.ts`** under the strict policy above; if the team prefers to allow direct `shared/ui` imports, that is a legitimate looser policy — write it explicitly ({ from: "feature", allow: ["shared"] }) and record it in an ADR, because the policy file is a decision, not an accident.

## Lab 2.2 — State-Ownership Dissection (25 minutes, worksheet)

**Scenario.** The portal's reader route (a real screen in this repository) shows a document list and a document pane. List the state pieces below and assign each its tier on the ownership ladder, with one sentence of justification each:

1. Which document is open
2. The markdown text of that document (fetched)
3. The current search query
4. Whether the search box is focused
5. Scroll position in the pane
6. Which labs the learner has completed
7. The app's nav highlight of the active route
8. The fetched-but-unchanged content of the other four documents

## Lab 2.2 Answer Key

1. **URL state** — sharing/restoring a specific document is a core reading behaviour; deep links must survive refresh (and do: the reader uses `?doc=`).
2. **Server cache** — the backend/portal owns the document; the UI caches a fetch with an explicit reload control (staleness policy visible to the user).
3. **URL state** — searches should be shareable and survive refresh; also keeps the results list in sync with browser navigation.
4. **Component-local** — ephemeral, dies with the input, no second consumer today (lift only when a badge or command palette needs it).
5. **Component-local (or sessionStorage if restore-on-reopen is required)** — per-view ephemeral; note the deliberate exception with its trigger condition.
6. **Persistent local (localStorage via the tracker module)** — user-owned progress data with export/import; the tracker's schema lives in one module, not scattered keys.
7. **Derived from URL/router state** — it should not be stored at all; the active route is the single source of truth and the highlight is computed.
8. **Server cache (same tier as 2, shared client-side cache)** — caching fetched-but-unopened documents is the point of a cache: memory-owned, hash-keyed, invalidated by the reload control.

::: key
Six distinct state pieces, one screen, six different homes — the ladder is not "useState vs Redux"; it is a routing table for state. Drilling and stale-bug complaints both trace back to pieces parked at the wrong tier.
:::

## Module 2 Debug Challenge (15 minutes)

A "just ship it" change added this to `features/checkout/CartBadge.tsx`: `import { useTracker } from "../analytics/internals/useTracker"`. Name: (a) the rule it violates in your Lab 2.1 policy, (b) two legitimate remediations ranked, (c) the anti-remediation to refuse.

### Answer Key

(a) The cross-feature disallow (feature → feature), and specifically the internals rule if you treat internals as their own element. (b) Ranked: first, **invert with an event** — checkout publishes `cart-updated` and analytics subscribes; zero coupling beyond a shared event contract. Second, **promote a public API** — if polling-like consumption is genuinely needed, checkout declares `useCartCount()` in its `index.ts` public surface and analytics imports the feature's public API (still a feature→feature import — allowed only if you relax the policy deliberately via ADR; hence ranking second). (c) Refuse: duplicating the hook into checkout, or an `eslint-disable` comment — both hide the coupling instead of pricing it.
