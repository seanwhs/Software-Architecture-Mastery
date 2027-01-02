# Field Note 14 — Exit the Building

The discipline's dirty secret is that we are far better at building than at leaving. Systems are stood up with ceremony and retired with a shrug; deprecated queues keep receiving traffic "just in case"; the old database survives four reorganizations and two migrations and then participates, unowned, in an incident nobody can explain. This note argues decommissioning is a first-class architectural discipline — with its own gates, its own telemetry, and its own postmortem lessons — and that the ability to leave cleanly is the mark of a team that can build safely.

## Why exits fail

Exits fail for three reasons, and only the first is technical. The technical reason: the old system's traffic is not actually known. The routing table, the config entries, the nightly job someone wrote in 2022 — the inbound calls live in folklore, not telemetry, so "nothing uses it anymore" is a guess repeated until someone believes it. The organizational reason: decommissioning has no visible value. Nobody thanks the team for the outage that didn't happen, and "turning it off" carries blame risk if anything breaks — so the shrug wins. The economic reason: the old system bills in small, quiet lines that never reach a decision threshold. Zombies are cheap individually and ruinous in aggregate.

The Atlassian incident of 2022 is the canonical cautionary tale in this portal's sourced library — not because a script deleted sites, but because *restoration ran on an aging, unexercised path for fourteen days*. Recovery throughput was the outage. The migration lesson and the decommission lesson are the same lesson: your system is not done being built until the path *away* from it is built and rehearsed too.

## The exit sequence

The Field Ops wing turns this into a six-stage strangler whose last stage — decommission deliberately — has its own checklist, and it is worth printing here in compressed form:

1. **Verify absence from telemetry.** Zero inbound calls for a full soak window, measured at the routing layer — not inferred from code search. Code search finds the callers you wrote down; telemetry finds the ones you didn't.
2. **Tombstone before deletion.** Suspend-and-recover (the delayed-deletion window Atlassian added after 2022) converts "deleted by mistake" from archaeology to undo. The tombstone period is set by your restore throughput, which you know because you drill it.
3. **Snapshot with a restore runbook.** The archive must be restorable, not merely stored. A backup whose restore has never been timed against the RTO is a rumour with a dashboard.
4. **Delete the routes, not just the compute.** The config entries, DNS records and routing rules are the zombie's food supply. Remove them or the traffic returns.
5. **Announce and enforce the retirement date.** Callers get a date and an escalation path — then the date holds. Decommissioning that bends to the first complaint becomes a never-ending exit.
6. **Close the loop in the tracker.** The retired system's dashboards, alerts and runbooks are deleted the same day. Half-deleted observability is how ghosts enter incident channels.

::: key The residency rule for old systems
A useful norm: *every system has a named owner and a retirement horizon, reviewed annually.* The horizon is not a deadline — it is a decision made explicitly. "This stays indefinitely because it is the system of record for X" is a legitimate outcome; "nobody has discussed it since 2023" is not. The review costs an hour a year per system and deletes the folklore debt that otherwise compounds until an incident.
:::

::: deep The capacity dividend
Teams that decommission well discover a compounding return: every retired system releases more than its compute. It releases *attention* — the dashboards nobody read, the alerts that always meant nothing, the dependency graph edges that made every change review longer. The discipline's practitioners report that the operational surface shrinks faster than the infrastructure bill does. Exit cleanly, and the next migration is easier, because the system you are leaving is smaller.
:::

*Systems earn their decommissioning the way they earn their SLOs: by design. Exit the building the way you'd want someone to exit yours — with the lights off, the keys left, and the log of what was taken.*
