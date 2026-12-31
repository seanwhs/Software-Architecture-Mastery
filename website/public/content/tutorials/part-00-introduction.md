<!-- Architecture Mastery — Tutorial Series -->

# Part 00 — Introduction: Outcomes, Architecture and Workspace Setup

> **Status:** Completed — Part 00 | **Active:** Part 01 | **Next:** Part 02
> **Series:** TaskFlow, the Architecture Mastery reference application · **Reading time:** 15 min · **Hands-on time:** 20 min

Welcome to the TaskFlow tutorial series. By the end of Part 06 you will have built, tested, governed and deployed a complete hexagonal TypeScript application — and embedded it into the Architecture Mastery portal, where it runs on static hosting with no backend. The series is the hands-on spine of the course: the main book explains the why, the workbook drills the skill, and this series is the how, step by step, with nothing left as an exercise for the reader.

## What you will build

**TaskFlow** — a task manager with create, list, filter, start, complete, reopen and delete. The feature list is small on purpose. What you are really building is the architecture around it:

- a **domain ring** with validated value objects, an enforced state machine and domain events;
- an **application ring** of six use cases wired through **four ports** (`TaskRepository`, `Clock`, `IdGenerator`, `EventPublisher`);
- three swappable **persistence adapters** — in-memory, browser localStorage, and REST — plus an in-page **mock server** that speaks the real API contract with zero network;
- a **DOM UI** that talks only to use cases;
- **governance**: an ESLint boundaries config that makes ring violations red builds, and a deployment that survives GitHub Pages sub-paths.

```
Architecture at a glance

        ┌──────────────────────────────────────────────┐
        │                  UI (DOM)                    │
        │   shell.ts — renderView (pure) + mount       │
        └───────────────┬──────────────────────────────┘
                        │ calls use cases only
        ┌───────────────▼──────────────────────────────┐
        │              APPLICATION (use cases)         │
        │  CreateTask · StartTask · CompleteTask ·     │
        │  ReopenTask · DeleteTask · ListTasks         │
        │  ports: TaskRepository · Clock · IdGenerator │
        │         · EventPublisher                     │
        └───────────────┬──────────────────────────────┘
                        │ implements / serves
        ┌───────────────▼──────────────────────────────┐
        │                 DOMAIN (pure)                │
        │  Task aggregate · TaskTitle · TaskPriority   │
        │  TaskId · state machine · events · errors    │
        └──────────────────────────────────────────────┘
     ▲ INFRASTRUCTURE adapters: memory · localStorage · REST(+mock)
```

## Who this is for and what you need

You are comfortable reading TypeScript (or a comparable typed language) and running `npm` commands. No prior architecture study is assumed — every term is defined at first use and backed by the main book chapter named in each part. You need Node.js 22 LTS, npm 10+, Git, and roughly five hours of focused time across all seven parts.

## Series roadmap and how each part works

| Part | You build | Book chapter |
| --- | --- | --- |
| 00 | Outcomes, architecture map, workspace setup | Ch. 1, 8 |
| 01 | Project scaffold: strict TS, Vitest, first failing test | Ch. 2, 3 |
| 02 | Domain ring: value objects, Task state machine, events, errors | Ch. 5.2–5.3 |
| 03 | Application ring: ports, Result, six use cases, fakes | Ch. 5.4–5.8 |
| 04 | Adapters: memory, localStorage, REST + mock server, mappers | Ch. 5.7, 8.3–8.5 |
| 05 | UI shell, composition root, iframe protocol, build | Ch. 4, 8.4–8.6 |
| 06 | Governance (boundaries lint), GitHub Pages deployment, checks | Ch. 7, 9 |
| 07 | *Extension:* design principles + Strategy contract tests (Python, JavaScript, C++, Java) | Ch. 11 |
| 08 | *Extension:* event envelope, outbox, idempotent consumer | Ch. 12.1, 12.4 |
| 09 | *Extension:* CQRS handlers, projections, bounded-context map | Ch. 12.2–12.3 |
| 10 | *Extension:* Twelve-Factor audit, deadlines, retry budget, fallback | Ch. 13 |

Parts 00–06 are the implementation spine: they end with the shipped TaskFlow app. Parts 07–10 are the Architecture Field Guide extension — deliberate, language-agnostic design reps that align the written curriculum with the portal's interactive guide. Nothing in the extension replaces the spine; the capstone still ships TaskFlow.

Every implementation step follows the same four beats:

1. **The Target** — what will exist after this step, stated as observable behaviour.
2. **The Concept** — the idea behind the step and the book chapter that owns it.
3. **The Implementation** — the exact code and commands, complete, no placeholders.
4. **The Verification** — the command(s) to run and the exact pass condition.

The finished reference for every step lives in `app/` — when in doubt, diff against it. The contract suite (`tests/repository.contract.test.ts`) is your safety net throughout: the moment an adapter drifts from the port, it turns red.

## Workspace setup

Run each block and match the pass condition before moving on.

### Step 00.1 — Node.js 22 LTS

**The Target.** `node --version` reports `v22.x` (or a later LTS with the same tooling behaviour).

**The Concept.** The whole toolchain (Vite 7, Vitest 3, ESLint 9 flat config) assumes modern LTS. Pinning the version avoids the classic "works on my machine" session before any architecture exists.

**The Implementation.** Install Node 22 via your package manager (`nvm install 22 && nvm use 22`, or the installer from nodejs.org). Verify npm is 10 or newer.

**The Verification.** `node --version && npm --version` — first line starts `v22.`, second is `10.` or higher.

### Step 00.2 — Clone and verify the repository

**The Target.** A local clone where the reference app's full check cycle passes on a clean machine.

**The Concept.** Trust the environment before writing code: if `npm ci` and the checks pass now, every later failure is *your* change, not your machine.

**The Implementation.**

```bash
git clone <your-repo-url> architecture-mastery
cd architecture-mastery/app
npm ci
npm run check        # typecheck + lint + test + build
```

**The Verification.** `npm run check` exits 0, prints `Test Files 4 passed (4)` / `Tests 48 passed (48)`, and ends with a Vite build writing `index.html`, one CSS and one JS asset into `../website/public/app/`.

### Step 00.3 — Run the app two ways

**The Target.** The same bundle serving from the portal and from a bare static server, proving the relative-base deployment rule before you depend on it.

**The Concept.** TaskFlow's bundle is built with `base: "./"` so asset URLs resolve under any path — the portal's sub-path (`…/app/`), a standalone host, or local preview (main book Ch. 8.6).

**The Implementation.**

```bash
# from the repository root:
cd website && npm ci && npm run build && npx serve dist -s
# open http://localhost:3000/app/  (TaskFlow embedded, sandbox banner shown)
```

**The Verification.** The TaskFlow UI renders at `/app/` with the sandbox banner; create, start and complete a task; reload the page — the sandbox banner stays and (in the default `memory` mode) the list resets, which is the ephemeral contract, not a bug. Switch the portal Lab route to localStorage mode to see persistence.

## Where the series goes next

Part 01 opens an empty folder and builds the scaffold: strict TypeScript, Vitest wired to the same Vite config, and the first deliberately-failing test — because in this series, every layer starts red and turns green by construction. Keep the reference `app/` open beside you; each part tells you exactly which files to compare.
