# Field Note 01 — Reading a Codebase Like an Architect

Most architecture education starts with blank-page design. Real work rarely does. You inherit a system — with its history, its compromises, its ghost towns and its load-bearing hacks — and the first architectural act is not designing something new. It is *reading what is there* well enough to change it safely.

This field note is a working method for exactly that: forming a defensible picture of an unfamiliar codebase in hours, not weeks.

## Start from the edges, not the entry point

::: key The dependency map is the real floor plan
Before reading any function, build the shape: module boundaries, dependency directions, and where the code concentrates. In the TaskFlow reference app, `npm run check` runs a boundaries lint — that lint config *is* a machine-readable floor plan. Look for its equivalent: an eslint-plugin-boundaries config, import restrictions, or package structure. Its absence is itself a finding: it means the boundaries exist only as convention, and conventions drift.
:::

Concretely, in the first hour:

1. **Read the README and the build config.** What compiles into what? Monorepo or not, the build graph is the deployment truth.
2. **List the top-level directories and rank them by size and churn** (`git log --format=%H -- <dir> | wc -l` over the last 90 days). High churn is where the product actually lives; a directory that is huge and cold is either a stable library or a museum.
3. **Find the lint and architecture rules.** Boundary configs, dependency-cruiser files, ArchUnit tests. These encode the *intended* architecture.
4. **Diff intent against reality.** Pick two or three import chains across a supposed boundary and check whether the rule holds in practice.

## Follow the error paths

Newcomers read happy paths; architects read failure paths. Where do errors originate, how do they travel, and where do they die?

::: deep The three questions of error-path archaeology
- **Where is the boundary?** Find where external failure (HTTP errors, DB errors, malformed input) becomes a domain-meaningful result. In a hexagonal codebase this is an adapter translating an exception into a domain error type.
- **What does the domain do with it?** Invariants should reject invalid states explicitly — look for the error type hierarchy and whether it carries domain vocabulary (`OverBudget`, `DuplicateTask`) or transport vocabulary (`Error 500`).
- **Where does it surface?** Trace one domain error to the user. If it dies as a generic message in a log file, you have found the shape of the observability budget.
:::

An afternoon of tracing error paths teaches you more about the real architecture than a week of reading controllers.

## Date the decisions

Code has strata. The original design is at the bottom; every expedient since is layered above. You can date the layers:

- **Naming drift** — early modules follow the founding vocabulary; later ones drift toward tooling vocabulary. Where the words change, a context boundary probably changed too.
- **Test style** — the age of a module shows in its tests. TDD-shaped suites suggest care; snapshot tests suggest speed pressure; absent tests suggest either stability or fear.
- **Dependency direction** — `git log -p` on a shared module reveals who borrows from whom. A module that everyone imports and nobody dares change is the de facto core — regardless of what the diagrams say.

::: applied Exercise: the one-page inheritance map
For a system you currently work on, produce one page: three boxes for the layers you believe exist, arrows for dependencies, and a red circle on every arrow that you suspect crosses a boundary it should not. Bring the page to the next design discussion and ask the team to correct it. The corrections are the architecture review; the page is your first ADR.
:::

## Read the tests as specifications

The test suite is the only documentation that the compiler checks against reality. Read it in this order:

1. **The naming scheme.** Test names are the team's sentence for what the system must do. `create_task_rejects_empty_title` is a specification statement; `test1` is an apology.
2. **The contract suite, if one exists.** Port/adapter contract tests tell you which seams are real and which are aspirational.
3. **What is *not* tested.** Coverage tells you where fear lives. Untested read paths and untested failure paths are where changes hurt.

## What you are actually looking for

An architect reading a codebase is hunting for five things:

| Looking for | Signal | Consequence |
| --- | --- | --- |
| The real boundaries | Lint configs, package visibility, import graphs | Where changes are cheap or expensive |
| The load-bearing core | High fan-in, low churn, fear to touch | What must never break casually |
| The drift | Where intent and code diverge | The next refactor's scope |
| The risk concentration | Error handling quality, test gaps at seams | Where incidents will come from |
| The decision record | ADRs, PR discussions, tribal lore | Why it is this way — and what it costs to change |

::: deep Why this matters more than the diagram
The repository is the only artifact that ships. Documentation, wikis and diagrams are *claims* about the system; the code is the system. Reading it like an architect — boundaries first, failure paths second, decisions dated in the code's own strata — turns vague unease about a codebase into a specific, testable list of risks and opportunities. That list is the raw material of every governance decision in Chapter 7: you cannot write a fitness function for a boundary you have not first seen.
:::

*Next in this series:* Field Note 02 — Latency Is a Feature.
