# Field Note 04 — The Security Review You Can Actually Do

Full security audits need specialists. But a working architect can catch the majority of the failures that actually cause incidents with a structured two-hour review — because most real-world breaches are not exotic; they are ordinary design decisions (a trusted network, a shared credential, an unvalidated boundary) that aged into vulnerabilities. This note is that review, in four passes.

## Pass 1 — Walk the trust boundaries

Security lives at boundaries, so name them all before looking for any flaw:

1. **Client ↔ your API** — the edge everyone remembers.
2. **Service ↔ service** — the edge everyone forgets. Inside a VPC, calls often run unauthenticated because "the network is private". Zero trust starts exactly there.
3. **Your system ↔ third parties** — webhooks in, API calls out, files imported.
4. **Human ↔ production** — deploys, dashboards, break-glass access.

::: key The boundary question set
For each boundary, four questions: *Who is proving identity here? What exactly may they do — and where is that decided? What data crosses, and does it need to? How do we know when this boundary is abused?* A boundary that cannot answer any of the four is not a boundary; it is a hallway.
:::

## Pass 2 — Hunt the credentials

Credential sprawl is the most common finding, and the most fixable:

- **Search the repo** for high-entropy strings and provider prefixes. Secrets in code get committed once and live in git history forever — rotation is the only cure.
- **Check the injection chain.** Where do environment variables and vault secrets actually reach? A secret that flows into logs, error reports or analytics is a leak with extra steps.
- **Scope every credential.** A database user that owns DDL rights used by an app that only reads and writes rows is a privilege graph failure waiting for its CVE.
- **Review service identity.** Can one pod impersonate another? Workload identity or mTLS per service; wildcard credentials nowhere.

## Pass 3 — Follow the data

::: deep Data classification in fifteen minutes
Make a three-row table: **public**, **internal**, **sensitive** (personal, financial, health). For each sensitive field, trace: where it is collected, where it is stored, where it is rendered, where it is logged. The gap between "stored encrypted" and "logged in clear" is where real incidents live — from SQL rows copied into debug logs to full request bodies in error trackers.
:::

The data pass also answers the compliance questions that shape architecture: retention (how long?), deletion (what does "delete" mean for derived copies, caches, backups?), and residency (where is it allowed to live?). These are design inputs, not paperwork — Chapter 9's AI-era architecture discussion leans on exactly this discipline, because training data and prompt logs are data.

## Pass 4 — Pressure-test the degradation paths

Under attack or overload, systems do not fail by exception — they fail by degradation. Review what each boundary does when stressed:

- **Rate limits:** which endpoints have them, and what does the limiter do to *authenticated* users? An unauthenticated abuse path that shares a bucket with real users is a denial-of-service against your own customers.
- **Fail-open vs fail-closed:** when the token service is down, does the API accept everything (fail-open) or reject everything (fail-closed)? Most systems choose fail-open by accident, in the error handler nobody reviews.
- **The admin surface:** every internal dashboard, debug endpoint and one-off script reachable from a network is part of your public attack surface in practice.

## Turn it into a habit, not an event

::: applied The one-page review artifact
The output of the review is one page: a boundary table (the four question-sets with answers), a credential inventory with scopes, the sensitive-data flows, and the degradation decisions with their rationale. Put it in the repo next to the ADRs, review it quarterly, and extend it whenever a new boundary appears. Where a review answer is ugly, it becomes a fitness function or a checklist item — exactly the governance machinery of Chapter 7 applied to security.
:::

The security review you can actually do will not replace penetration tests or a dedicated security team — but it changes the conversation. Instead of "security is a phase we will fund later", the team owns a living model of its boundaries, credentials and data flows. That model is what makes every later security investment land on prepared ground — and it is, precisely, an architectural artifact.

*— End of the Field Notes series. The essays index lives in the Reader sidebar.*
