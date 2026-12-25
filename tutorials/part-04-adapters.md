# Part 04 — Adapters: Memory, localStorage, REST and the In-Page Mock Server

> **Status:** Completed — Parts 00–03 | **Active:** Part 04 | **Next:** Part 05
> **Prerequisites:** Part 03 application ring green · **Reading time:** 20 min · **Hands-on time:** 60 min

## The Target

A `src/infrastructure/` ring with three `TaskRepository` implementations — in-memory, localStorage-backed, and REST over a transport seam — plus the in-page `MockTaskApiServer` that implements the Appendix C.4 contract, the mappers that own both wire shapes and error translation, and the contract suite proving all three adapters behave identically. After this part, switching storage is a one-line change in the composition root.

## The Concept

- **Mappers own both worlds** (main book Ch. 5.7). The API speaks snake_case (`task_title`, `created_at`); the domain speaks types. Exactly one file knows both, so a wire-format change touches one file and its tests. The same file maps domain errors to HTTP statuses — the error strategy from Ch. 5.7 in its natural habitat.
- **The transport seam.** `ApiTaskRepository` depends on a `Transport` function, not on `fetch`. Production wiring passes `fetch`; sandbox "API mode" passes the in-page mock server. The adapter is exercised against a contract-realistic server with zero network — and the contract suite runs it in Node CI.
- **The sandbox is a mode, not a fork.** localStorage mode is the same application with one adapter swapped — which is why the embedded portal app and a real deployment share every line above the ports.

## The Implementation

### Step 04.1 — Memory adapter (and the test store)

`src/infrastructure/memory-task-repository.ts` is a `Map<string, Task>` behind the port — ten lines. It is both the sandbox default and the reference implementation for the contract suite.

### Step 04.2 — The key/value seam and localStorage adapter

`src/infrastructure/local-task-repository.ts` depends on a three-method `KeyValueStore` interface (`getItem`, `setItem`, `removeItem`) — so the adapter is fully testable in Node (the contract suite passes a `Map`-backed store), while the browser wrapper (`local-store.ts`) supplies `window.localStorage` and knows how to *probe* availability:

```ts
export class LocalStorageStore implements KeyValueStore {
  static available(): boolean {
    try {
      const probe = "__taskflow_probe__";
      window.localStorage.setItem(probe, "1");
      window.localStorage.removeItem(probe);
      return true;
    } catch { return false; }   // private mode / disabled storage
  }
}
```

Every storage access is wrapped; failures surface as `StorageUnavailableError`, which the composition root translates into the honest-degradation banner (Ch. 6.7): memory fallback with a visible notice, never a silent loss or an infinite spinner.

### Step 04.3 — Mappers

`src/infrastructure/mappers.ts`: `taskToDto` / `taskFromDto` (the snake_case wire shape), `rehydrate` (domain validation runs again on load — storage can be stale or hand-edited), and `httpStatusFor` / `domainErrorForStatus` (Appendix C.3's translation table as code: `EMPTY_TITLE`→422, `INVALID_TRANSITION`→409, `TASK_NOT_FOUND`→404, `STORAGE_UNAVAILABLE`→503).

### Step 04.4 — The transport seam and REST adapter

`src/infrastructure/api-task-repository.ts`:

```ts
export interface HttpResponse { readonly status: number; readonly body: string; }
export type Transport = (path: string, init?: TransportInit) => Promise<HttpResponse>;
```

The adapter unwraps `{ data }` / `{ error: { code, message } }` envelopes, maps `404` on `findById` to `null` (the port's "missing" contract — not an error), and wraps transport-level failures as `StorageUnavailableError`. `save()` maps to `PUT /tasks/:id` (upsert; the server creates on first write — Appendix C.4).

### Step 04.5 — The in-page mock server

`src/infrastructure/mock-server.ts` implements the whole contract: routes, envelopes, validation errors, transition enforcement for direct `POST /:id/start|complete|reopen` clients, and idempotency-key replay for `POST /tasks`. One subtlety the contract suite forces you to confront: **`PUT` is a repository upsert** — the domain already validated the aggregate, so the server persists the full representation it is given (including `status`), while the `POST` transition endpoints keep enforcing transitions for clients that bypass the repository. Write that sentence into the code as a comment; it is a real ADR-grade decision at mock scale.

### Step 04.6 — The contract suite

`tests/repository.contract.test.ts` defines the suite once and runs it against all three adapters:

```ts
runRepositoryContract("memory", () => new MemoryTaskRepository());
runRepositoryContract("local (key/value store)", () => new LocalStorageTaskRepository(mapStore()));
runRepositoryContract("api (mock server transport)", () =>
  new ApiTaskRepository(mockTransport(new MockTaskApiServer(() => FIXED_NOW))));
```

Six assertions per adapter: save/rehydrate, missing→null, upsert-after-transition, findAll, delete-one, clear. This is Lab 5.2's "contract suite" fitness function, executable, from main book Ch. 3.5.

## The Verification

```bash
npx vitest run                       # 48 passed across 4 files
npx tsc --noEmit && npx eslint src --max-warnings 0
```

**Pass condition:** the full suite green — three identical contract blocks green means the port is adapter-independent. As a demonstration of the payoff, change the contract test's `local` registration to `memory` and nothing else should need to change; switch it back.

## Pitfall lab: the leaky adapter, replayed

Before Part 04's clean adapters, read the leaky version in workbook Lab 3.1 — the entity that calls `fetchJson` and `JSON.parse` and returns `"ERROR"` strings. Point at each leaking line and name its ring; then compare with the clean `api-task-repository.ts` you just built. Every line that moved went *outward* past a port. If you can narrate that diff from memory, the hexagon is yours; if not, re-run the lab before Part 05.
