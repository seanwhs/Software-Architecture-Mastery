# Appendix A — Glossary

Terms are defined as this course uses them. Each entry gives the working definition first; where a term has a broader industry meaning, the entry sticks to what the concept means inside this book's examples — TaskFlow, the portal, and StackTown.

| Term | Definition |
| --- | --- |
| Aggregate | A cluster of domain objects treated as a single unit for data changes, with one entry point (the aggregate root) that enforces all invariants. |
| ADR (Architecture Decision Record) | A short, numbered document capturing one architecture decision: context, decision, status, and consequences. |
| Backpressure | A queueing strategy where an overloaded component signals upstream producers to slow down instead of silently dropping work. |
| Boundary (module) | An explicit contract separating two parts of a codebase; crossing it is allowed only through a declared public API. |
| Bounded Context | A DDD unit where a model and its language are consistent; the same word may mean different things in different contexts. |
| Cache Stampede | A failure where many concurrent requests miss an expired cache key simultaneously and overwhelm the origin. |
| Cohesion | How strongly the parts of one module belong together; high cohesion means one clear reason to change. |
| Command–Query Separation (CQS) | Principle that a method either performs an action or returns data, never both in one operation. |
| Composition Root | The single place (outermost ring) where concrete adapters are constructed and injected into the core. |
| Contract Test | A shared test suite run against every implementation of a port, proving adapters stay equivalent. |
| Coupling | The degree to which one module depends on another's internals; lower coupling means changes stay local. |
| Domain Event | A fact that happened in the business domain (e.g., TaskCompleted), published for other parts of the system to react to. |
| Entity | A domain object identified by identity (an id) that persists across state changes, unlike a value object. |
| Eventual Consistency | A consistency model where replicas converge over time without a guarantee that every read sees the latest write immediately. |
| Fan-in / Fan-out | The number of modules that depend on a module (fan-in) and the number it depends on (fan-out); core code wants high fan-in, low fan-out. |
| Fitness Function | An executable test that asserts an architectural property (e.g., dependency direction) so drift fails the build. |
| Graceful Degradation | A designed, reduced-functionality response when a dependency fails: what is served, what is flagged, what fails fast. |
| Hexagonal Architecture | An architecture that places the domain at the centre, reached only through ports, with technology specifics isolated in adapters. |
| Idempotency | Property of an operation that produces the same result when repeated, enabling safe retries in distributed systems. |
| Load Balancer | A component that distributes incoming requests across a pool of servers using a strategy such as round-robin or least-connections. |
| One-way / Two-way Door | Classification of decisions by reversal cost: one-way doors deserve ADRs and slow review; two-way doors deserve speed. |
| P95 Latency | The response time that 95 percent of requests beat; a tail-latency metric more honest than the average. |
| Port | A technology-agnostic interface (e.g., TaskRepository) that the application core defines and infrastructure adapters implement. |
| Prop Drilling | Passing props through many component layers that do not use them, a smell that the state is owned at the wrong tier. |
| Read Replica | A database copy that serves read traffic, scaling read throughput while writes go to the primary. |
| Repository | A port that persists and rehydrates aggregates, hiding storage technology behind a collection-like interface. |
| RIB (Router, Interactor, Builder) | Uber's component architecture separating routing, business logic and construction so logic trees can be deep while view trees stay shallow. |
| Rigor Toggle | A reading mode (Applied / Analytical / Deep-Dive) that filters the same authored content to different depths. |
| Sandbox Mode | Running an application against in-browser substitutes (localStorage, in-memory fakes) instead of a real backend. |
| Slider (Trade-off) | A named pair of attributes exchanged by a design decision, with the invoice stated on both sides. |
| SOLID | Five design principles — Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion — that keep change local. |
| Strangler Fig Migration | An incremental migration that grows a new system around the old one until the old core can be switched off. |
| Tail Latency | The slowest requests (p95, p99); systems are judged by the tail because users experience it. |
| Use Case | An application-layer operation orchestrating domain objects through ports to deliver one user intent (e.g., CreateTask). |
| Value Object | An immutable domain object defined by its attributes and validated at construction, with no identity of its own. |
| Vertical Slice | A feature organised end-to-end (UI, logic, data access) rather than by technical layer, optimising for feature teams. |
| YAGNI | You Aren't Gonna Need It — build for the requirement you actually have, not the one you imagine. |

## A.1 TaskFlow-Specific Vocabulary

The reference application adds a handful of project-specific terms, collected here so tutorials and code reviews share one language: **ring** (domain, application, infrastructure, or ui — membership proven by imports); **sandbox banner** (the visible notice that the embedded app persists to the browser only); **state protocol** (the four postMessage events — ready, state, reset, task-done — from Chapter 8.4); **staleness budget** (the maximum age at which cached data may still be served, flagged); and **governance battery** (the repository's checks scripts: license audit, artifact audit, bundle budget, offline fallback, localStorage round-trip, keyboard/ARIA heuristics, embedded-app smoke, and simulation smoke).
