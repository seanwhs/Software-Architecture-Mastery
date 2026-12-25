# Part 05 — UI Shell, Composition Root, Portal Bridge, and the Build

> **Status:** Completed — Parts 00–04 | **Active:** Part 05 | **Next:** Part 06
> **Prerequisites:** Part 04 adapters green · **Reading time:** 15 min · **Hands-on time:** 55 min

## The Target

A `src/ui/` ring whose `renderView` is a pure function (string in, string out — testable in Node), a `mount` that wires events to use cases only, a `composition.ts` that selects adapters from runtime config, the four-message portal bridge (`taskflow:ready`, `taskflow:state`, `taskflow:reset`, `taskflow:task-done` — Appendix C.5), and a production Vite build that lands in `website/public/app/` with relative asset paths. After this part the app runs in a browser, embeds in the portal, and degrades honestly when storage is missing.

## The Concept

- **The UI knows use cases, nothing else** (main book Ch. 4.3's component contract, Ch. 8.2). No adapter imports, no storage keys, no `fetch` — if the UI can reach infrastructure, the hexagon has a hole the lint config will catch in Part 06.
- **Pure render, thin mount.** `renderView(state): string` builds the whole screen as HTML; `mountTaskFlow(root, ctx)` owns event listeners and re-renders after each use case resolves. Purity buys Node-testable UI assertions (XSS escaping included) without a browser in CI.
- **The composition root is the only plumber** (Ch. 5.4). `buildContext(config)` reads `{ storage, apiBase, sandboxBanner }`, constructs the adapter set, wires use cases, and reports `degraded` when the requested mode is unavailable. Configuration is injected once; the rings never read `window` (Appendix C.5's rule).

## The Implementation

### Step 05.1 — The pure view

`src/ui/shell.ts` — the render contract (essentials; full file in `app/src/ui/shell.ts`):

```ts
export interface UiState {
  summaries: TaskSummary[];
  filter: StatusFilter;
  banner: string | null;
  message: string | null;
  storageMode: string;
}

export function escapeHtml(text: string): string { /* & < > " ' */ }

export function renderView(state: UiState): string {
  // header + storage badge + sandbox banner + add form (labelled inputs)
  // filter buttons with aria-pressed · stats line with aria-live="polite"
  // task list: title + priority/status chips + due + per-status action buttons
  //   each button: data-action / data-id / aria-label="Start task: {title}"
  // empty state paragraph when the list is empty
}

export function mountTaskFlow(root: HTMLElement, ctx: TaskFlowContext,
                               options: MountOptions = {}): { refresh(): Promise<void> } {
  // listens: submit (#task-form → create.execute) · click ([data-filter], [data-action])
  // after every use-case resolution: refresh() → renderView → innerHTML
  // failure paths render the message region (role="alert")
}
```

Accessibility is part of the contract, not decoration: labelled inputs, `aria-pressed` filters, `aria-live` stats, per-task `aria-label`s on every action button, and user content escaped at render time (`<script>` in a title must never survive into the DOM — `tests/ui.test.ts` asserts exactly that).

### Step 05.2 — The composition root

`src/composition.ts` — the adapter decision table:

| Config | Adapter set | Notes |
| --- | --- | --- |
| `storage: "memory"` (default) | `MemoryTaskRepository` | ephemeral sandbox |
| `storage: "local"` | `LocalStorageTaskRepository(new LocalStorageStore())` | falls back to memory + `degraded` when `LocalStorageStore.available()` is false |
| `storage: "api", apiBase: "mock"` | `ApiTaskRepository(mockTransport(new MockTaskApiServer()))` | contract-realistic, zero network |
| `storage: "api", apiBase: "https://…"` | `ApiTaskRepository(fetchTransport(apiBase))` | real deployment |

The returned `TaskFlowContext` carries the use cases, the event bus, `reset()` (repository `clear()` + mock reset) and `counts()` for the portal bridge. The degraded path is the visible banner — "Requested storage is unavailable — running in memory" — the Ch. 6.7 contract applied to a browser.

### Step 05.3 — The portal bridge

`src/iframe-protocol.ts` wires the four messages only when embedded (`window.parent !== window`): announce `taskflow:ready {storage}`; on every UI refresh send `taskflow:state {counts, storage}`; listen for `taskflow:reset` from the parent, clear, and confirm with a fresh state message. Both directions verify `event.source === window.parent` and `event.origin === window.location.origin` — same-origin embedding only, stated in the code, not just the docs.

### Step 05.4 — Entry point and build

`src/main.ts` reads `window.__TASKFLOW_CONFIG__` (declared on `Window` via `declare global`), builds the context, wires the bridge, and mounts into `#app`. Then:

```bash
npm run build    # vite build → ../../website/public/app/
```

Observe the output: `index.html` plus one CSS and one JS asset, all referenced with **relative** paths — the `base: "./"` decision from Part 01 doing its job. Drop the built `index.html` on any static host at any depth and it resolves.

### Step 05.5 — The UI contract test

`tests/ui.test.ts` runs `renderView` in Node: sandbox banner and storage badge render; stats line matches `aria-live`; status-appropriate action buttons carry accessible labels (`Start task: …` / `Reopen task: …`); the active filter has `aria-pressed="true"`; a `<script>` title is escaped; an empty list renders the empty state, not an empty `<ul>`.

## The Verification

```bash
npx vitest run                     # 48 passed
npm run build                      # assets land in ../website/public/app/
npx serve ../../website/public/app # open the printed URL directly (standalone check)
```

Then the portal check from the repository root: `cd website && npm ci && npm run dev`, open the Lab route — TaskFlow renders inside the portal with the sandbox banner; create → start → complete; click **Reset** and watch the state clear; toggle to localStorage mode, repeat, reload the page and watch tasks persist.

**Pass condition:** suite green, build assets relative (inspect `website/public/app/index.html` for `./assets/…`), portal embed interactive, Reset and persistence both demonstrable.

## Pitfall lab: the infinite spinner, prevented

The spec's failure mode for embedded apps is silent breakage: a blank iframe, a spinner that never resolves, a reset that does nothing. Your three defences, in code you just wrote: the availability probe (never assume storage exists), the degraded banner (never fail silently), and the bridge's origin checks (never trust parent messages blindly). Break each on purpose once — stub `available()` to false, corrupt the origin string — and watch the app stay usable. That habit is the whole lab.
