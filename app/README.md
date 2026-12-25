# TaskFlow — the Architecture Mastery Reference Application

A deliberately small task manager built to demonstrate hexagonal architecture end-to-end in TypeScript: a pure domain ring, an application ring of use cases over four ports, three swappable persistence adapters (in-memory, localStorage, REST), and a DOM UI that knows only use cases.

**This is the app the tutorials build** (see `../tutorials/`, Parts 00–06) and the app embedded in the Architecture Mastery portal at `/app` in client-side sandbox mode.

## Commands

```bash
npm ci          # install exactly what the lockfile pins
npm test        # vitest: domain, use cases, repository contract suite, UI contract
npm run lint    # eslint + eslint-plugin-boundaries: the rings are enforced here
npm run build   # vite build → ../website/public/app (relative base "./")
npm run check   # typecheck + lint + test + build in one pass
```

## Layout (rings)

```
src/
├── domain/           pure business logic — imports NOTHING from other rings
├── application/      use cases + the four ports the core owns
├── infrastructure/   adapters: memory, localStorage, REST (+ in-page mock server)
├── ui/               DOM shell over use cases only (renderView is a pure function)
├── composition.ts    the composition root — adapter wiring lives here and only here
├── iframe-protocol.ts portal bridge (taskflow:ready/state/reset/task-done)
└── main.ts           entry point; reads window.__TASKFLOW_CONFIG__
```

## Sandbox configuration

```ts
window.__TASKFLOW_CONFIG__ = {
  storage: "memory" | "local" | "api",  // adapter selection (default: memory)
  apiBase: "https://…",                  // required for "api"; the literal "mock" wires the in-page mock server
  sandboxBanner: true,                   // show the client-side sandbox notice
};
```

- `memory` — ephemeral, reset on reload. The portal default.
- `local` — tasks persist in this browser's localStorage (sandbox mode). Falls back to memory with a visible banner when storage is unavailable.
- `api` — REST adapter over the contract in `../books` Appendix C.4 (`apiBase: "mock"` runs the contract against the in-page mock server with zero network).

## Governance

`eslint.config.js` classifies the rings and enforces the dependency policy: the domain imports nothing; application imports domain; infrastructure and ui import application + domain; only `src/*.ts` (composition/entry) may import infrastructure. A violation is a red build, not a review comment.
