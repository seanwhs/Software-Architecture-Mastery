# Appendix B — Sources, Reference Materials and Further Reading

This course was assembled from public reference materials provided with the brief plus established professional literature. This appendix maps every source to its role in the curriculum. Reference repositories are used conceptually — patterns and terminology — and none of their content is redistributed in this repository; the external books are cited by title and author for further reading only and are not included here.

## B.1 Reference Repositories Provided with the Brief

| Source | Role in this course |
| --- | --- |
| programming-principles (webpro/programming-principles) | Principle catalogue grounding Module 1: SOLID, KISS, YAGNI, DRY, connascence, Law of Demeter, CQS, composition over inheritance. Chapter 2's principle treatments follow its taxonomy. |
| system-design-react-code-examples | Frontend system-design concerns grounding Module 2: SPA vs SSR vs MPA framing, state tiers, rendering behaviour, performance deep-dive reading list. |
| Uber RIBs (uber/RIBs) | Source of the Router/Interactor/Builder separation adapted in Chapter 4.4; the logic-tree vs view-tree distinction and the "business logic drives the app" principle are RIBs' documented motivations. |
| eslint-plugin-boundaries (javierbrea/eslint-plugin-boundaries) | The element-type and dependency-policy model used in Chapters 4.5 and 7.2 and in both shipped lint configurations. |
| backend-cheats (cheatsnake/backend-cheats) | Visual cheat-sheet grounding for Module 4's topic selection: databases, networking, OS and security fundamentals that the capacity worksheets assume. |
| domain-driven-hexagon (Sairyss/domain-driven-hexagon) | Reference structure for Module 3 and TaskFlow: module layout with domain/commands/queries separation, ports as interfaces owned by the core, DDD base classes, CQRS-lite interpretation, dependency-cruiser governance. |
| Software Architecture Books (archive) | External reading list only (see B.2). Titles cited; content not redistributed. |
| Sample Web Site (archive) | Structural and aesthetic reference: a Singapore computing-course portal with level tracks, syllabus anchors and study modes. The portal's module-track navigation and rigor toggles mirror that concept. No mirror artifacts (hts-cache, scraper logs, CDN stubs) were shipped; all portal code and content are original. |

## B.2 Further Reading (cited by title, not redistributed)

The following professional works informed the treatment of architecture trade-offs and governance. They are commercial or independently published titles; consult them for depth beyond this course's scope:

1. *Fundamentals of Software Architecture* — Mark Richards and Neal Ford: quality attributes and the architect's decision-making scope.
2. *Software Architecture: The Hard Parts* — Neal Ford, Mark Richards, Pramod Sadalage, Zhamak Dehghani: trade-off analysis discipline (the "slider" grammar of Chapter 3).
3. *Clean Architecture* — Robert C. Martin: the dependency rule and screaming-architecture framing behind Chapters 2 and 5.
4. *Software Architecture Patterns* — Mark Richards: layered, event-driven, microkernel and space-based patterns as a pattern catalogue.
5. *The Software Architect Elevator* — Gregor Hohpe: connecting technical and business decks; the source of the "decisions worth recording" filter in Chapter 3.
6. *The C4 Model for Visualising Software Architecture* — Simon Brown: diagram notation; this book's figures use a simplified box-and-arrow style inspired by C4's context/container levels.
7. *Designing Data-Intensive Applications* — Martin Kleppmann: consistency models and the reliability vocabulary behind Chapter 6.
8. *Domain-Driven Design* — Eric Evans, and *Implementing Domain-Driven Design* — Vaughn Vernon: aggregates, bounded contexts and repositories (Chapter 5).
9. *Building Evolutionary Architectures* — Neal Ford, Rebecca Parsons, Patrick Kua, Pramod Sadalage: fitness functions and incremental change, the frame for Chapter 7.
10. *Release It!* — Michael Nygard: production failure patterns, circuit breakers and the degradation contracts of Chapter 6.7.

## B.3 Tooling and Licenses

Everything this repository ships or builds with is FOSS. Code is MIT-licensed; documents and media are CC BY-SA 4.0. The toolchain — Node.js, npm, TypeScript, Vite, React, React Three Fiber, Tailwind CSS, eslint-plugin-boundaries, Python with python-docx/python-pptx/matplotlib, LibreOffice for document conversion — is catalogued with license identifiers in `THIRD_PARTY_NOTICES.md` at the repository root. Illustrations (the module cartoons) and diagrams were produced for this course specifically; the cartoons are labelled as illustrative in their captions and make no claims about real systems or agencies.

## B.4 Content Provenance Statement

All prose in this course was written for this project. Where a principle or pattern carries a name (SOLID, RIBs, strangler fig, C4), the name's origin is credited inline on first use. Numeric examples — traffic rates, latency budgets, cache TTLs — are illustrative teaching figures and are marked as such where they appear; they encode no measurement from any real production system, agency, or company.
