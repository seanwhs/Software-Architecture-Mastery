/** Field Ops — "Architecture in Production" wing (v4.0).
 *  The run-half of the discipline: incident command, SLOs and error budgets,
 *  capacity, cost architecture, migration execution, on-call design and the
 *  postmortem craft. Real case studies keep their published sources; fictional
 *  training cases live in cases.ts, AI-era material in aiage.ts.
 *  All math is pure and deterministic so the checks battery can fixture it. */

export interface OpsPrinciple {
  id: string;
  title: string;
  body: string;
  example: string;
}

export interface OpsRole {
  role: string;
  owns: string;
  failsWhen: string;
}

export interface SeverityLevel {
  sev: string;
  definition: string;
  response: string;
  comms: string;
  example: string;
}

export interface OpsIncident {
  id: string;
  org: string;
  date: string;
  sector: string;
  duration: string;
  impact: string;
  rootCause: string;
  contributing: string[];
  lesson: string;
  guard: string;
  tags: string[];
  source: [string, string]; // [label, url]
}

export interface SliDefinition {
  name: string;
  type: "availability" | "latency" | "freshness" | "correctness" | "durability";
  good: string;
  bad: string;
  watchFor: string;
}

export interface DeployStrategy {
  id: string;
  name: string;
  exposure: number;      // fraction of users exposed to a bad build at first fault
  detectFactor: number;  // multiplier on detection time (1 = as fast as you observe)
  rollbackMinutes: number;
  costMultiplier: number;
  summary: string;
  watchFor: string;
}

export interface StranglerStage {
  id: string;
  title: string;
  goal: string;
  signals: string[];     // done-when signals
  trap: string;
}

export interface CutoverGate {
  gate: string;
  pass: string;
}

export interface OnCallRule {
  rule: string;
  why: string;
}

export interface ToilSource {
  activity: string;
  hoursPerWeek: number;
  automatable: "now" | "later" | "human-forever";
}

/* ------------------------------------------------------------------ */
/* Principles                                                          */
/* ------------------------------------------------------------------ */

export const OPS_PRINCIPLES: OpsPrinciple[] = [
  { id: "op1", title: "You are running a production system, even when you call it a beta",
    body: "Users do not read your launch labels. The moment one real person depends on one real request, you owe that request an SLO, a dashboard and a rollback path — regardless of what the roadmap calls the product.",
    example: "A 'beta' payments page is still the page money moves on. Give it the same incident severity ladder as the flagship." },
  { id: "op2", title: "Hope is not an SLO",
    body: "Reliability targets must be written down, derived from user journeys, and measurable from signals you actually collect. An aspiration without an SLI is a wish, and wishes do not page.",
    example: "'The API should be fast' becomes: p99 of order-creation latency ≤ 400 ms at the gateway, measured over 28 days, from tracing spans." },
  { id: "op3", title: "Errors are a budget, not a taboo",
    body: "You cannot hold 100% reliability and ship features; the error budget is the contract that lets engineers ship and users still get the reliability they asked for. Spend it deliberately; freeze launches when it is gone.",
    example: "99.9% over 28 days gives ~43 minutes of acceptable failure. A failed launch that burns 30 of them triggers the reliability freeze — by policy, not by argument." },
  { id: "op4", title: "Deploy small, verify wide",
    body: "Blast radius is a design parameter. Progressive delivery ties each traffic increment to automatic SLO analysis, so a bad build is a 5% experiment instead of a Tuesday morning outage.",
    example: "A canary gate compares error rate and p99 on 5% of traffic for 10 minutes; promotion happens only if both beat the stable fleet." },
  { id: "op5", title: "Capacity is a forecast; headroom is a decision",
    body: "Utilization is not capacity planning. Peak shapes, failover doubling and the utilization knee where queues explode must be priced in — before the traffic arrives, not after.",
    example: "At 50% utilization a service absorbs a 2× failover; at 85% the same failover is an outage. Choose the headroom policy explicitly per tier." },
  { id: "op6", title: "The cost of a request is part of its design",
    body: "Every architectural choice casts a shadow on the bill: n+1 queries, chatty sync calls, cross-AZ chatter, egress-heavy payloads. Unit economics belong in design reviews, next to latency budgets.",
    example: "A per-tenant cost dashboard shows tenant #7 drives 38% of egress — the fix is response pagination, not a bigger budget line." },
  { id: "op7", title: "Migrations are products, not projects",
    body: "A migration ships behind routing you control, syncs through change capture you monitor, and advances through gates you can stop at. Big-bang cutovers are not migrations; they are bets.",
    example: "Strangler traffic shifts by 5% steps; each step holds for a soak window with dual-read verification before the next." },
  { id: "op8", title: "The on-call rotation is architecture made visible",
    body: "Page volume, alert quality and escalation paths reflect how well services were carved and instrumented. If the rotation drowns, the fix is architectural — fewer, clearer services with better signals — not more heroism.",
    example: "Cutting pages 10× by deleting noisy alerts and adding symptom-based SLO alerts beats adding a third on-call tier." },
  { id: "op9", title: "Postmortems fix systems, not people",
    body: "Humans under pressure behave predictably; systems that depend on them not making slips are the defect. Blameless reviews hunt the enabling conditions — and end with owned, dated action items.",
    example: "A mistyped command deleted production rows. The postmortem targets the change pipeline that allowed typed-by-hand SQL near customer data." },
  { id: "op10", title: "Kill your darlings on a schedule",
    body: "Decommissioning is a first-class discipline: snapshot, tombstone, delete, and verify the absence. Systems that are never turned off accumulate failure surface that outlives the teams who understood them.",
    example: "A deprecated queue kept receiving replicas of traffic for two years — and was the amplifier in the eventual incident. Tombstone first, then delete." },
  { id: "op11", title: "Resilience is rehearsed, never assumed",
    body: "Failover paths that have never carried traffic do not work; they merely compile. Game days, chaos experiments and restore drills exercise the recovery story within a chosen blast radius.",
    example: "The quarterly restore drill finds the backup key rotation broke — in a drill, with 3 engineers, instead of during the incident, with all of them." },
  { id: "op12", title: "Design the incident, not just the system",
    body: "Incidents are certain; their cost is not. Command structure, severity ladders, comms cadence and the status page are architecture for the day something breaks — design them when everything is calm.",
    example: "A pre-agreed severity matrix turns 'is this a big deal?' — a 40-minute argument — into a 30-second declaration with the right people paged." },
];

/* ------------------------------------------------------------------ */
/* Incident command playbook                                           */
/* ------------------------------------------------------------------ */

export const INCIDENT_ROLES: OpsRole[] = [
  { role: "Incident Commander", owns: "The whole incident: declares severity, runs the timeline, assigns work, calls rollbacks, ends the incident. Does not fix things themselves.",
    failsWhen: "The IC dives into debugging — nobody is steering, decisions wait for whoever is deepest in the weeds." },
  { role: "Operations Lead", owns: "Hands-on diagnosis and mitigation: logs, metrics, config, rollbacks. May delegate; owns the technical state.",
    failsWhen: "Two people both 'drive the terminal' — actions overwrite each other and the timeline records fiction." },
  { role: "Communications Lead", owns: "Status page, stakeholder updates, support talking points, exec briefings — on cadence, in plain language.",
    failsWhen: "Comms are ad-hoc: support invents answers, execs escalate sideways, trust burns faster than the outage." },
  { role: "Scribe", owns: "The immutable timeline: every action, decision, finding and metric with a timestamp. The postmortem's raw material.",
    failsWhen: "Nobody records anything — the postmortem is reconstructed from memory, and the timeline is a novel." },
  { role: "Subject-Matter Experts", owns: "Deep system knowledge on call-in: the schema, the vendor, the legacy service. Consulted by the Ops Lead, never self-tasking.",
    failsWhen: "Five SMEs debate in one channel while the Ops Lead waits for permission to try the obvious rollback." },
];

export const SEVERITY_MATRIX: SeverityLevel[] = [
  { sev: "SEV-1", definition: "Core user journey down or data at risk; no viable workaround.",
    response: "Page immediately, 24/7. IC mandatory. Exec notified ≤ 15 min.", comms: "Status page ≤ 20 min, then every 30 min.",
    example: "Checkout returns 5xx for all users; replica lag threatens order integrity." },
  { sev: "SEV-2", definition: "Major feature degraded for many users, or one region/AZ impaired.",
    response: "Page during hours; on-call engages ≤ 15 min. IC assigned.", comms: "Status page ≤ 45 min, then hourly.",
    example: "Search p99 > 3× SLO; EU region failing over with degraded reads." },
  { sev: "SEV-3", definition: "Minor feature degraded, workaround exists, or internal tooling hit.",
    response: "Ticket, fix in hours. IC optional.", comms: "Support brief if customer-visible.",
    example: "CSV export omits a column; admin dashboard slow." },
  { sev: "SEV-4", definition: "Cosmetic or logging-only issue; no user impact.",
    response: "Backlog.", comms: "None.",
    example: "Deprecated metric missing from an internal board." },
];

export const PLAYBOOK_STEPS: Array<{ step: string; detail: string }> = [
  { step: "Detect", detail: "Symptom-based alerts fire on user-visible SLOs, not on every cause. The alert page carries the journey, the dashboard link and the runbook link." },
  { step: "Declare", detail: "Anyone may declare. Match the severity matrix, open the incident channel, start the scribe timeline. Declaring wrong-but-corrected beats declaring late." },
  { step: "Assign", detail: "Name an IC, Ops Lead, Comms Lead and Scribe — out loud, so silence is a prompt. The IC's first job is to stop others from self-organizing badly." },
  { step: "Stabilize", detail: "Mitigate before root-causing: rollback, failover, shed load, flag off. Root-cause hunting during a bleeding incident is how outages get longer." },
  { step: "Communicate", detail: "Updates on cadence even when the update is 'no change'. Internal exec briefs every SEV-1 hour; status page before the press page." },
  { step: "Resolve", detail: "Verify the SLO recovered and stays recovered through one soak window. Declare resolved, not 'quiet now, fingers crossed'." },
  { step: "Learn", detail: "Blameless review within 48h: timeline from the scribe log, contributing factors, owned and dated action items — then actually retire them." },
];

/* ------------------------------------------------------------------ */
/* Sourced incident library — real events, published sources           */
/* ------------------------------------------------------------------ */

export const OPS_INCIDENTS: OpsIncident[] = [
  { id: "inc-knight-2012", org: "Knight Capital", date: "2012-08-01", sector: "Financial trading",
    duration: "45 minutes of live trading",
    impact: "~$440M lost in under an hour; the firm was only survivable via an emergency acquisition.",
    rootCause: "A decade-old dead test flag ('Power Peg') was repurposed as an installation marker during a rushed deploy of new order-handling code. On eight servers the flag deployed in the wrong order, activating the dead Power Peg code path which fired real orders, while the new code was also live.",
    contributing: ["Deployment required a manual 8-server flag sequence with no verification step", "Dead code was kept live instead of deleted, with a plausible-looking flag", "No per-server post-deploy validation; a single check would have caught one wrong server", "No global kill switch that a human could hit in minutes"],
    lesson: "Deploys are config, and config is code: an undeployable-by-design rollout turned a bug into an extinction event in 45 minutes.",
    guard: "Idempotent, all-or-nothing deploys; delete dead code paths; post-deploy canary checks per node; a one-button global kill switch.",
    tags: ["deployment", "dead code", "change management"],
    source: ["SEC Administrative Proceeding 34-70694", "https://www.sec.gov/litigation/admin/2013/34-70694.pdf"] },
  { id: "inc-gitlab-2017", org: "GitLab.com", date: "2017-01-31", sector: "Dev tools SaaS",
    duration: "~18 hours down; ~300 GB of issue/snippet data lost (≈5 hours unrecoverable)",
    impact: "Customers lost repository issues and snippets; the incident became a defining study in operational backups and transparency.",
    rootCause: "During a db performance incident, a stressed operator ran a database wipe against the wrong host (the primary). Five of six backup mechanisms were silently failing or not covering the data; restoring from the one working (24h-old Azure) backup cost ~18 hours of downtime and lost ~5 hours of customer data.",
    contributing: ["Five of six backup methods broken or untested — nobody had restored in anger", "No host-level safeguards: wipe commands runnable on production primaries", "Late-night fatigue incident: recovery attempts were made under time pressure", "LVM snapshots configured but never actually taken"],
    lesson: "A backup you have never restored is a rumour. Test restores regularly, and make destructive commands require a hardware-level lock to reach production.",
    guard: "Scheduled, monitored, restore-tested backups; production hosts where destructive paths require explicit unlocks; incident fatigue protocols.",
    tags: ["backup", "restore", "human factors"],
    source: ["GitLab incident report", "https://about.gitlab.com/2017/02/01/gitlab-dot-com-data-breach-incident/"] },
  { id: "inc-github-2018", org: "GitHub.com", date: "2018-10-21", sector: "Dev tools SaaS",
    duration: "24 hours 5 minutes degraded",
    impact: "Repository metadata and web/API served degraded; event data inconsistency for ~6h20m; a global brand outage from one US-East datacenter.",
    rootCause: "Routine network maintenance split US-East from the West. The metadata database's orchestrator lost quorum and promoted a different leader in each segment; writes to the unreachable leader were lost. Fixing the split-brain and re-running the data-integrity backfill took a day — with the decade-old 2TB MySQL cluster as the single point of dependency.",
    contributing: ["A single, unsharded, hand-managed metadata database bottlenecked global recovery", "Orchestrator quorum allowed a split-brain promotion instead of failing safe", "Data-integrity checks took hours at the cluster's scale", "Failover runbooks assumed a healthy network; the failure domain included the tooling itself"],
    lesson: "Recovery time is bounded by your worst dependency. Multi-region does not help if one hand-managed database holds the write path.",
    guard: "Sharded/failover-tested metadata; quorum that fails safe; rehearsed data-reconciliation tooling sized for real volumes.",
    tags: ["database", "split-brain", "failover"],
    source: ["GitHub post-incident analysis", "https://github.blog/2018-10-30-oct21-post-incident-analysis/"] },
  { id: "inc-cloudflare-2019", org: "Cloudflare", date: "2019-07-02", sector: "Edge/CDN",
    duration: "27 minutes global",
    impact: "~50% of requests through Cloudflare failed with 502s worldwide; half the internet's error spike traceable to one regex.",
    rootCause: "A new edge-worker rule contained a regex whose backtracking blew up on a specific gluing pattern in a WAF policy expression. CPU exhaustion on edge machines cascaded: capacity dropped, health checks flapped, systems rebuilt continuously — all triggered by one policy push.",
    contributing: ["The WAF policy expression that triggered the runaway regex was merged and rolled out globally in seconds", "The vulnerable regex ran in production before load tests completed", "No CPU-usage guard rail on edge workers", "Recovery was slowed by the same crash-looping behavior"],
    lesson: "A single unbounded-cost expression can take down a planet. Put execution-cost ceilings around user-supplied and operator-supplied programs alike.",
    guard: "Regex/worker CPU budgets with hard timeout; staged rollout with canary evaluation; global kill switch for policy pushes.",
    tags: ["regex", "cpu exhaustion", "rollout"],
    source: ["Cloudflare post-mortem", "https://blog.cloudflare.com/cloudflare-outage-02-july-2019/"] },
  { id: "inc-facebook-2021", org: "Facebook / Meta", date: "2021-10-04", sector: "Social platform",
    duration: "~6 hours global",
    impact: "Facebook, Instagram, WhatsApp and Oculus unreachable for billions of users; internal tools down too — recovery was done physically in datacenters.",
    rootCause: "A routine backbone maintenance command unintentionally withdrew the BGP routes announcing Facebook's authoritative DNS servers. With DNS down, clients and engineers could not reach anything — and internal tools that depended on the same network could not be used to fix it.",
    contributing: ["BGP management tooling lacked a guard rail against withdrawing routes for critical infra", "Authoritative DNS servers lived inside the same failure domain as the backbone change", "Internal tooling assumed connectivity — no out-of-band management path", "Global load on edge proxies caused an additional collateral failure mode"],
    lesson: "Map your control-plane dependencies: the system you need to fix the outage must not share its failure domain with the outage.",
    guard: "Out-of-band management; DNS in an independent failure domain; change guards on critical route announcements; dependency maps treated as architecture.",
    tags: ["dns", "bgp", "control plane", "coupled failure"],
    source: ["Meta engineering write-up", "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/"] },
  { id: "inc-fastly-2021", org: "Fastly", date: "2021-06-08", sector: "Edge/CDN",
    duration: "56 minutes global",
    impact: "Major websites (government, news, commerce) returned 503s worldwide.",
    rootCause: "A customer pushed an unusual service configuration that tripped a latent software bug introduced in a May release, crashing edge nodes globally. A second config trigger re-crashed the fleet during recovery.",
    contributing: ["The triggering config pattern had no test coverage — the bug shipped unnoticed in a routine release", "One customer action could propagate globally in minutes (single global config domain)", "The recovery re-introduction re-triggered the same path before the fix landed"],
    lesson: "Global config propagation without staged validation turns any customer into a fleet-wide deploy trigger.",
    guard: "Configuration canaries, staged global rollout, crash-loop protection on edge nodes.",
    tags: ["config", "edge", "latent bug"],
    source: ["Fastly post-mortem", "https://www.fastly.com/post-mortem-analysis-june-8-outage"] },
  { id: "inc-atlassian-2022", org: "Atlassian", date: "2022-04-05", sector: "SaaS collaboration",
    duration: "Up to 14 days of restoration",
    impact: "883 sites belonging to 775 customers deleted; the long tail of restores took two weeks.",
    rootCause: "A legacy app-maintenance script was fed a list of site IDs instead of app IDs, and 'deleted' full customer sites. Restores ran through a slow, per-site process on top of an aging stack, stretching one mistake into a fortnight.",
    contributing: ["Script accepted wholesale-deletion scopes with no dry-run or confirmation gate", "No delayed-deletion tombstone: sites were gone rather than recoverable-in-place", "Restore throughput was the real outage duration — untested at that volume", "Legacy internal tooling had organically gained destructive reach"],
    lesson: "Recovery throughput is an SLA: your outage lasts exactly as long as your slowest restore path. Tombstone (suspend, then purge) before hard deletes.",
    guard: "Delayed-deletion tombstoning; dry-run + allowlist for maintenance scripts; restore drills at realistic volume.",
    tags: ["human factors", "restore", "decommissioning"],
    source: ["Atlassian post-incident review", "https://www.atlassian.com/blog/how-we-build/post-incident-review-april-2022-outage"] },
  { id: "inc-cloudflare-2023", org: "Cloudflare", date: "2023-11-02", sector: "Edge/CDN",
    duration: "~6 hours of degraded control plane & analytics",
    impact: "Dashboard, API, analytics and logging degraded; traffic serving survived (the data plane was separate).",
    rootCause: "A datacenter power event took down the primary control-plane cluster. Two diesel generators started but their circuit breakers were faulty; restoration at the disaster-recovery facility then surfaced database replication and failover gaps under real load.",
    contributing: ["Critical control plane concentrated in one facility with a shared power domain", "DR site failover had not been exercised at production scale", "Telemetry (the thing you look at during incidents) was in the blast radius", "Redundancy existed on paper (generators) but failed at the last link in the chain"],
    lesson: "Redundancy that has never carried production load is decorative. DR is a muscle, exercised or absent.",
    guard: "Multi-facility control plane; DR game days with real traffic; keep observability in an independent failure domain.",
    tags: ["power", "dr", "observability"],
    source: ["Cloudflare post-mortem", "https://blog.cloudflare.com/post-mortem-on-cloudflare-control-plane-and-analytics-outage"] },
  { id: "inc-crowdstrike-2024", org: "CrowdStrike", date: "2024-07-19", sector: "Security software",
    duration: "Recovery measured in days for affected fleets",
    impact: "~8.5 million Windows devices crashed (BSOD); airlines, hospitals, banks and broadcasters disrupted worldwide.",
    rootCause: "A rapid-response content update (Channel File 291) contained a malformed IPC template instance. The content validator accepted it; the kernel-level sensor dereferenced the bad data and crashed the OS. Content updates deploy globally without staged rollout by design — speed is the product.",
    contributing: ["Content validation had a gap the specific bad instance slipped through", "Kernel-code-adjacent data shipped without staged canary exposure", "Recovery required per-machine manual remediation — no remote automatic path", "Single-vendor concentration made one supplier's bug a global event"],
    lesson: "When your product's value is speed of change, your validation must be that much stronger — and recovery must be designed for the worst fleet, not the average one.",
    guard: "Shadow/staged content deployment with fleet-safe canary analysis; validation fuzzing for machine-consumed data; remote recovery paths.",
    tags: ["content update", "validation", "blast radius"],
    source: ["CrowdStrike root cause analysis", "https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf"] },
  { id: "inc-aws-2021", org: "AWS (us-east-1)", date: "2021-12-07", sector: "Cloud provider",
    duration: "Several hours of impaired APIs",
    impact: "Login flows, Alexa, Ring, Disney+ and uncountable downstream services failed — us-east-1's blast radius is the internet's default zone.",
    rootCause: "Automated scaling activity for an internal AWS network subsystem triggered an unexpected load surge that cascaded: DynamoDB API endpoints impaired, which then flooded downstream services that auto-scaled aggressively in response, amplifying the event across the region.",
    contributing: ["us-east-1 is the default region for thousands of stacks — concentration of dependency", "Downstream services auto-scaled into the impairment, adding load precisely when the system was weakest", "Retry storms amplified the cascade (no jitter/backoff discipline)", "Status page and dashboards themselves degraded during the event"],
    lesson: "Retry with exponential backoff and jitter is a civic duty in shared clouds; default-region concentration is an architectural decision you are making even if you never discussed it.",
    guard: "Backoff + jitter + circuit breakers on every cross-service call; region-diverse critical paths; autoscaling policies that fail calm, not hot.",
    tags: ["cascade", "autoscaling", "retry storm"],
    source: ["AWS post-event summary", "https://aws.amazon.com/message/12721/"] },
  { id: "inc-aws-2025", org: "AWS (us-east-1)", date: "2025-10-20", sector: "Cloud provider",
    duration: "Hours of multi-service impact",
    impact: "DynamoDB API endpoints unresolvable; hundreds of dependent services (social, finance, smart-home, gaming) degraded worldwide.",
    rootCause: "A latent race condition in DynamoDB's automated DNS management — during a routine expansion of the DNS fleet — emptied the records for the service's API endpoints. Clients could not resolve DynamoDB; dependent internal subsystems (including network-address allocation) then jammed, extending recovery.",
    contributing: ["A five-year-old race surfaced only when fleet expansion hit the right interleaving", "Single-region concentration again multiplied the blast radius", "Recovery complexity compounded via dependent internal subsystems", "High retry pressure from global clients slowed the fleet's recovery"],
    lesson: "Even planet-scale automation fails on a one-in-years interleaving. Design DNS/control planes to fail toward the last known good, and diversify regions for genuinely critical paths.",
    guard: "Fail-safe automation (never empty the endpoint set); last-known-good config fallback; region diversity for critical journeys.",
    tags: ["dns", "automation", "race condition"],
    source: ["ThousandEyes outage analysis", "https://www.thousandeyes.com/blog/aws-outage-analysis-october-20-2025"] },
  { id: "inc-cloudflare-2025", org: "Cloudflare", date: "2025-11-18", sector: "Edge/CDN",
    duration: "~3 hours of global 5xx",
    impact: "Widespread 5xx across CDN and security products; Cloudflare's own dashboard and status page (coincidentally) affected; described by the CEO as the worst outage since 2019.",
    rootCause: "A routine security hardening of the ClickHouse permissions changed a metadata query's result set — it began returning duplicate rows from underlying shards. The bot-management 'feature file' built from that query doubled in size, crossed the proxy's hard limit of 200 features, and crashed the module on every affected machine.",
    contributing: ["A benign-looking privilege change had a global behavioral side effect on one query", "No size/shape guard on a machine-consumed config artifact", "The failing module crashed instead of degrading to last-known-good", "Engineers first suspected a DDoS — misdirection cost recovery time"],
    lesson: "Machine-consumed artifacts need contracts with hard limits and fail-to-last-good behavior; a database 'read' can be a deploy.",
    guard: "Artifact contracts (size, schema, checksum) with last-known-good serving; staged validation of config-generating queries; canary the consumers of generated artifacts.",
    tags: ["database", "config artifact", "permissions"],
    source: ["InfoQ coverage of the post-incident report", "https://www.infoq.com/news/2025/11/cloudflare-global-outage-cause/"] },
];

export const INCIDENT_TAGS = ["deployment", "dead code", "change management", "backup", "restore", "human factors", "database", "split-brain", "failover", "regex", "cpu exhaustion", "rollout", "dns", "bgp", "control plane", "coupled failure", "config", "edge", "latent bug", "restore", "decommissioning", "power", "dr", "observability", "content update", "validation", "blast radius", "cascade", "autoscaling", "retry storm", "automation", "race condition", "config artifact", "permissions"];

/* ------------------------------------------------------------------ */
/* SLO math (pure + deterministic)                                     */
/* ------------------------------------------------------------------ */

/** Error budget math. budgetRequests = (1 - target) × window × traffic. */
export function sloBudget(target: number, windowDays: number, requestsPerDay: number) {
  const budgetRequests = Math.round((1 - target) * windowDays * requestsPerDay);
  return {
    budgetRequests,
    budgetMinutes: (1 - target) * windowDays * 24 * 60, // total allowed full-outage minutes
    perDay: (1 - target) * requestsPerDay,
  };
}

/** Current burn rate: how fast you consume budget vs. the sustainable pace of 1.0. */
export function burnRate(target: number, windowHoursSoFar: number, badEvents: number, totalEvents: number): number {
  if (totalEvents <= 0 || windowHoursSoFar <= 0) return 0;
  const allowedRate = 1 - target;
  const actualRate = badEvents / totalEvents;
  void windowHoursSoFar; // rate is pace-relative, not absolute time (see burnAlerts for windowing)
  return actualRate / allowedRate;
}

/** Multi-window, multi-burn-rate alert conditions (SRE Workbook ch. 5). */
export function burnAlerts(shortBurn: number, longBurn: number) {
  const pairs = [
    { name: "1h vs 14.4× / 5m vs 14.4×", short: 14.4, long: 14.4, sev: "page" },
    { name: "6h vs 6× / 30m vs 6×", short: 6, long: 6, sev: "page" },
    { name: "3d vs 1× / 6h vs 1×", short: 1, long: 1, sev: "ticket" },
    { name: "6d vs 0.5× / 3d vs 0.5×", short: 0.5, long: 0.5, sev: "ticket" },
  ];
  return pairs.map((p) => ({ ...p, fires: shortBurn >= p.short && longBurn >= p.long }));
}

export const SLI_EXAMPLES: SliDefinition[] = [
  { name: "Availability", type: "availability", good: "HTTP < 500 or a gRPC non-error", bad: "5xx / timeouts counted as bad",
    watchFor: "Count at the user seam (LB/gateway), not inside services — internal retries hide user-visible failure." },
  { name: "Latency", type: "latency", good: "p99 ≤ budget for the journey", bad: "Tail requests above budget",
    watchFor: "Averages hide the tail your users actually feel; always percentile against a budget per endpoint." },
  { name: "Freshness", type: "freshness", good: "Data age ≤ threshold", bad: "Stale beyond threshold",
    watchFor: "Pipelines that silently stall are the classic freshness killer — alert on data age, not job success." },
  { name: "Correctness", type: "correctness", good: "Reconciliation finds zero mismatches", bad: "Mismatches found",
    watchFor: "Cheap to fake in dashboards; only real when a reconciliation job runs against production data." },
  { name: "Durability", type: "durability", good: "Restore drills succeed within RPO", bad: "Drill gaps vs RPO",
    watchFor: "Durability is proven by restore, not by 'backups exist'. Drill with production-scale volumes." },
];

/* ------------------------------------------------------------------ */
/* Capacity math (pure + deterministic)                                */
/* ------------------------------------------------------------------ */

export function littlesLaw(arrivalPerSec: number, avgTimeInSystemSec: number) {
  return arrivalPerSec * avgTimeInSystemSec;
}

function lnFactorial(n: number): number {
  // exact small values + Stirling with correction — stable to n≈2000
  let sum = 0;
  for (let k = 2; k <= n; k++) sum += Math.log(k);
  return sum;
}

/** Erlang-C: probability a request must wait, expected queue length and wait for c servers. */
export function erlangC(arrivalPerSec: number, serviceTimeSec: number, servers: number) {
  const offered = arrivalPerSec * serviceTimeSec; // Erlangs
  if (servers <= offered) {
    return { offeredLoad: offered, utilization: offered / servers, probWait: 1, queueLen: NaN, waitSec: NaN, note: "unstable: offered load exceeds servers" };
  }
  const a = offered, c = servers;
  let sumTerms = 0;
  for (let k = 0; k < c; k++) sumTerms += Math.exp(k * Math.log(a) - lnFactorial(k));
  const last = Math.exp(c * Math.log(a) - lnFactorial(c)) * (c / (c - a));
  const probWait = last / (sumTerms + last);
  const utilization = a / c;
  const queueLen = (probWait * utilization) / (1 - utilization);
  return { offeredLoad: offered, utilization, probWait, queueLen, waitSec: queueLen / arrivalPerSec, note: "M/M/c steady state" };
}

/** Headroom verdict: failover doubling + burst need a utilization ceiling, chosen per tier. */
export function headroomVerdict(utilization: number) {
  if (utilization >= 0.9) return { tone: "bad" as const, verdict: "Knee zone: queues explode non-linearly; any failover doubles into saturation." };
  if (utilization >= 0.75) return { tone: "warn" as const, verdict: "Tight: ok for bursty-but-bounded traffic; no safe failover capacity." };
  if (utilization >= 0.5) return { tone: "warn" as const, verdict: "Reasonable for stateless tiers; stateful primaries may want more." };
  return { tone: "good" as const, verdict: "Comfortable: absorbs a 2× failover or a burst without queueing drama." };
}

export const SHEDDING_LADDER: Array<{ rung: string; detail: string }> = [
  { rung: "1. Shed non-critical work first", detail: "Disable prefetch, recommendations, analytics flushes — features users won't miss during a storm." },
  { rung: "2. Degrade quality before availability", detail: "Serve cached/stale data, trim payloads, fall back to cheaper models or smaller images." },
  { rung: "3. Admission control at the edge", detail: "Rate-limit by tenant priority; return 429 with Retry-After; never let unbounded work into the core." },
  { rung: "4. Protect the invariant core", detail: "Payments and identity keep capacity; everything else yields. The ladder is written down before the storm." },
];

/* ------------------------------------------------------------------ */
/* Cost architecture (pure + deterministic)                            */
/* ------------------------------------------------------------------ */

export interface UnitEconomicsInput {
  monthlyRequests: number;
  computePerMillion: number;   // $ per 1M requests (compute+services)
  storageGb: number;
  storagePerGbMonth: number;
  egressGb: number;
  egressPerGb: number;
  fixedMonthly: number;        // base infra: clusters, control planes, licenses
  revenueMonthly: number;
}

export function unitEconomics(i: UnitEconomicsInput) {
  const computeCost = (i.monthlyRequests / 1_000_000) * i.computePerMillion;
  const storageCost = i.storageGb * i.storagePerGbMonth;
  const egressCost = i.egressGb * i.egressPerGb;
  const total = computeCost + storageCost + egressCost + i.fixedMonthly;
  const perRequest = i.monthlyRequests > 0 ? total / i.monthlyRequests : 0;
  const perMillion = perRequest * 1_000_000;
  const marginPct = i.revenueMonthly > 0 ? ((i.revenueMonthly - total) / i.revenueMonthly) * 100 : 0;
  // 50/30/20 sanity: compute, storage+egress, fixed shares of the infra bill
  const shares = {
    compute: total > 0 ? (computeCost / total) * 100 : 0,
    data: total > 0 ? ((storageCost + egressCost) / total) * 100 : 0,
    fixed: total > 0 ? (i.fixedMonthly / total) * 100 : 0,
  };
  return { computeCost, storageCost, egressCost, total, perRequest, perMillion, marginPct, shares };
}

export const FINOPS_GUARDRAILS: string[] = [
  "Tag everything (team, service, tenant, env) — allocation is the precondition for every other decision.",
  "Showback before chargeback: publish each team's bill for a quarter before you start deducting it.",
  "Budget alerts on growth rate, not just absolute spend — a 3× month-over-month jump is an architecture signal.",
  "Review the top 10 cost lines in architecture reviews; regressions get an ADR like any other quality trade-off.",
  "Commitment coverage follows the stable baseline: commit to the floor, spot/burst the tail, never commit to a peak.",
  "Egress is a design smell: cross-AZ chatter and heavyweight payloads are fixable in the architecture, not the contract.",
];

/* ------------------------------------------------------------------ */
/* Deployment strategy model (pure + deterministic)                    */
/* ------------------------------------------------------------------ */

export const DEPLOY_STRATEGIES: DeployStrategy[] = [
  { id: "bigbang", name: "Big bang (all at once)", exposure: 1.0, detectFactor: 1.0, rollbackMinutes: 25, costMultiplier: 1.0,
    summary: "One fleet switch. Fastest to ship, largest blast radius, slowest to detect (nobody expects the new build to be the cause).",
    watchFor: "Every bad deploy is a SEV-1 candidate; rollbacks race the bug's growth." },
  { id: "rolling", name: "Rolling (batches per datacenter)", exposure: 0.35, detectFactor: 0.7, rollbackMinutes: 15, costMultiplier: 1.1,
    summary: "Batch-by-batch replacement. Balanced default for stateless fleets.",
    watchFor: "Mixed-version operation must be supported for the whole window." },
  { id: "bluegreen", name: "Blue/green", exposure: 1.0, detectFactor: 1.4, rollbackMinutes: 2, costMultiplier: 2.0,
    summary: "Two full environments; traffic flips atomically. Rollback is instant, detection is deferred until real traffic sees it.",
    watchFor: "Databases and caches are shared state — the flip does not protect data migrations." },
  { id: "canary", name: "Canary (5% → 25% → 100%)", exposure: 0.05, detectFactor: 0.5, rollbackMinutes: 4, costMultiplier: 1.2,
    summary: "Automatic SLO analysis gates each increment. Smallest realistic blast radius for a bad build.",
    watchFor: "Needs trustworthy per-version metrics and enough traffic to make 5% statistically meaningful." },
  { id: "flagged", name: "Feature flags", exposure: 0.0, detectFactor: 0.4, rollbackMinutes: 1, costMultiplier: 1.15,
    summary: "Deploy decoupled from release; code ships dark, flags release to cohorts. Rollback is a config flip.",
    watchFor: "Flag debt is a code smell: every long-lived flag doubles the tested surface. Sunset flags on a schedule." },
  { id: "shadow", name: "Shadow traffic", exposure: 0.0, detectFactor: 0.35, rollbackMinutes: 0, costMultiplier: 1.6,
    summary: "New version mirrors production traffic without user responses. Catches performance and correctness drift before exposure.",
    watchFor: "Side effects must be suppressed (double emails are real); shadow infra costs real money." },
];

export function rolloutModel(s: DeployStrategy, fleetSize: number, badBuildProbability: number, mttdMinutes: number, requestsPerMinute: number) {
  const detect = Math.max(0.5, mttdMinutes * s.detectFactor);
  const badUserMinutes = badBuildProbability * fleetSize * s.exposure * (detect + s.rollbackMinutes);
  const badRequests = badBuildProbability * requestsPerMinute * s.exposure * (detect + s.rollbackMinutes);
  const expected = badUserMinutes;
  return { detectMinutes: detect, badUserMinutes: expected, badRequests: Math.round(badRequests), rollbackMinutes: s.rollbackMinutes, costMultiplier: s.costMultiplier };
}

/* ------------------------------------------------------------------ */
/* Migration execution (strangler)                                     */
/* ------------------------------------------------------------------ */

export const STRANGLER_STAGES: StranglerStage[] = [
  { id: "seams", title: "1. Find the seams", goal: "Choose the smallest valuable slice: one bounded capability with clear requests and one route.",
    signals: ["Traffic inventory per capability exists (who calls what, how much)", "The first seam has an owner on both sides", "Contract tests describe the current behavior"],
    trap: "Choosing the seam by org politics instead of by traffic and risk." },
  { id: "route", title: "2. Stand up the routing layer", goal: "A layer you control (gateway, proxy, service mesh) decides per-request which implementation serves traffic — the strangler's throttle.",
    signals: ["Routing decisions are config, not deploys", "Per-route traffic split is observable", "Fallback to the legacy path is one config flip"],
    trap: "Bypassing the router 'just for this one call' — the exception becomes the architecture." },
  { id: "shadow", title: "3. Run in shadow", goal: "Mirror real traffic to the new implementation; compare responses, latencies and side effects without user exposure.",
    signals: ["Diff report shows response parity above agreed threshold", "Latency of the new path within budget", "Side effects suppressed and verified"],
    trap: "Shadow success on happy-path traffic only — edge cases never mirrored." },
  { id: "sync", title: "4. Sync the data (CDC, not dual-write)", goal: "Change data capture flows both ways with explicit ownership; dual-writes are a hazard pattern, not a strategy.",
    signals: ["Replication lag measured and within SLO", "Reconciliation job finds zero drift on a soak window", "Schema evolution rules agreed"],
    trap: "Dual-write 'temporarily' — temporary becomes permanent and drift becomes silent corruption." },
  { id: "cutover", title: "5. Cutover through gates", goal: "Shift traffic in small verified steps (5% → 25% → 50% → 100%), each gated on user-visible SLOs; keep the rollback flip warm.",
    signals: ["Each step soaked without budget burn", "Legacy path still deploys and serves (rollback is real)", "Reads and writes cut over in deliberate order"],
    trap: "Cutting over writes and reads at once — you lose the ability to back out mid-flight." },
  { id: "decommission", title: "6. Decommission deliberately", goal: "Snapshot, tombstone, delete, verify absence. The migration ends when the old thing is gone and nothing calls it.",
    signals: ["Zero inbound calls for a full soak window (verified from telemetry, not hopes)", "Data snapshot archived with restore runbook", "Tombstone period elapsed, then resources deleted"],
    trap: "Leaving the old system 'just in case' — it becomes the unowned failure surface of the next incident." },
];

export const CUTOVER_GATES: CutoverGate[] = [
  { gate: "Contract tests green on both implementations", pass: "The consumer-driven suite passes for legacy and new paths." },
  { gate: "Shadow diff parity ≥ agreed threshold", pass: "≥99.9% response parity over a full weekday of mirrored traffic." },
  { gate: "Replication lag within SLO", pass: "CDC lag p99 under the freshness budget for 7 consecutive days." },
  { gate: "Reconciliation finds zero drift", pass: "A full-table reconciliation on the soak window reports zero unexplained mismatches." },
  { gate: "Rollback rehearsed this week", pass: "The flip back to legacy was executed in a drill within the last 7 days." },
  { gate: "SLOs green at current split", pass: "Error budget burn < 1× at the current traffic percentage for the soak window." },
  { gate: "Owner sign-off recorded", pass: "The ADR/checklist records who approved the next increment, and when." },
];

/* ------------------------------------------------------------------ */
/* On-call & toil                                                      */
/* ------------------------------------------------------------------ */

export const ONCALL_RULES: OnCallRule[] = [
  { rule: "Symptom alerts page; cause alerts log", why: "Users experience symptoms. Ten cause-alerts firing for one outage is noise that buries the signal." },
  { rule: "Every page links its runbook and dashboard", why: "A page without a runbook trains the responder to ignore pages." },
  { rule: "No page without an action", why: "If nothing can be done, it is a report, not a page. Reports go to email, not sleep." },
  { rule: "Primary gets paged; secondary gets informed", why: "Escalation is a timer, not a reflex — auto-escalate after 5 minutes unacknowledged." },
  { rule: "Rotations ≤ 1 week, handovers written", why: "Fatigue compounds; a written handover transfers context, not war stories." },
  { rule: "Post-compensation days are policy", why: "A 3am SEV-1 is real work. Recovery days are how you avoid punishing the people who fix things." },
  { rule: "Every incident leaves an action item with an owner and a date", why: "Reviews without retired action items are theater." },
  { rule: "Track pages per engineer per week", why: "The metric that predicts burnout — and the earliest signal your architecture needs carving." },
];

export function toilBudget(engineers: number, toilHoursPerWeek: number, hoursPerEngineer = 40) {
  const totalHours = engineers * hoursPerEngineer;
  const pct = totalHours > 0 ? (toilHoursPerWeek / totalHours) * 100 : 0;
  const verdict = pct <= 20 ? "healthy: engineering capacity dominates" : pct <= 50 ? "warning: at the SRE ceiling — automation backlog now" : "burnout trajectory: stop the line, architect the toil away";
  return { totalHours, pct, verdict };
}

export const TOIL_SOURCES: ToilSource[] = [
  { activity: "Manual deploys & release babysitting", hoursPerWeek: 6, automatable: "now" },
  { activity: "Reactive pages & false alarms", hoursPerWeek: 8, automatable: "later" },
  { activity: "Hand-rolled customer data fixes", hoursPerWeek: 4, automatable: "now" },
  { activity: "Certificate/key rotation ceremonies", hoursPerWeek: 3, automatable: "now" },
  { activity: "Cross-team coordination meetings about drift", hoursPerWeek: 5, automatable: "later" },
  { activity: "Incident review writing", hoursPerWeek: 2, automatable: "human-forever" },
];

/* ------------------------------------------------------------------ */
/* Postmortem template + readiness checklist                           */
/* ------------------------------------------------------------------ */

export const POSTMORTEM_SECTIONS: Array<{ id: string; title: string; prompt: string; example: string }> = [
  { id: "impact", title: "Impact", prompt: "Who was affected, how badly, for how long — in numbers a non-engineer can quote.",
    example: "Checkout unavailable for all EU users 14:02–14:41 UTC; ~11,000 failed orders; ~€220k GMV deferred (per finance)." },
  { id: "timeline", title: "Timeline", prompt: "Timestamped facts from the scribe log: detection, declaration, actions, comms, resolution. No narrative, no blame.",
    example: "14:02 p99 alert fired → 14:06 declared SEV-2 → 14:11 rollback started → 14:41 SLO recovered, soak begun." },
  { id: "detection", title: "Detection & response", prompt: "How was it detected (vs. who reported it)? How long from impact to declaration? What slowed response?",
    example: "Detected by SLO alert in 4 min; a support ticket at 13:58 preceded it but was triaged as SEV-4 — triage guidance updated." },
  { id: "cause", title: "Root causes & contributing factors", prompt: "Technical AND systemic: the trigger, plus every enabling condition. Multiple causes is the honest shape.",
    example: "Trigger: config push with unbounded regex. Contributing: no CPU guard on edge workers; policy rollout was global-instant." },
  { id: "wentwell", title: "What went well", prompt: "Name what worked — it is as load-bearing as what failed, and it must survive the action items.",
    example: "Kill switch worked as designed; comms cadence held; DR database was current." },
  { id: "wentwrong", title: "What went poorly", prompt: "Process, tooling, architecture — phrased as system properties, not people failures.",
    example: "Rollback required two humans and a wiki page; staging had no production-shaped traffic for canary analysis." },
  { id: "luck", title: "Lucky vs. good", prompt: "Separate luck from design, or you will budget for luck. What failed that you did not know you depended on?",
    example: "Lucky: the incident fell outside the batch window. Good: backoff+jitter kept retries from cascading." },
  { id: "actions", title: "Action items", prompt: "Owned, dated, sized — and tied to the contributing factors. An action item without a date is a wish.",
    example: "CPU budget on edge workers — owner: platform, due 2026-02-15; canary gate for policy pushes — owner: security, due 2026-02-28." },
];

export const OPS_CHECKLIST: Array<{ section: string; item: string }> = [
  { section: "SLOs & signals", item: "Every user journey has a written SLO with an SLI measured at the user seam" },
  { section: "SLOs & signals", item: "Symptom-based alerts wired to multi-window burn rates; cause alerts downgraded to tickets" },
  { section: "SLOs & signals", item: "Error budget policy exists: what freezes when the budget is spent" },
  { section: "SLOs & signals", item: "Dashboards show golden signals per service: latency, traffic, errors, saturation" },
  { section: "Capacity", item: "Headroom policy per tier is written (utilization ceiling at peak + failover)" },
  { section: "Capacity", item: "Load shedding ladder documented and rehearsed (which features yield first)" },
  { section: "Capacity", item: "Autoscaling fails calm: bounded scale-up, jittered retries, no thundering herd" },
  { section: "Cost", item: "All resources tagged; showback report reviewed monthly per team" },
  { section: "Cost", item: "Unit economics (cost per request/tenant) tracked with growth, not just totals" },
  { section: "Cost", item: "Commitment coverage matches the stable baseline, not the peak" },
  { section: "Delivery", item: "Progressive delivery: canary or blue/green with automatic SLO analysis" },
  { section: "Delivery", item: "Rollback is one action and rehearsed this month" },
  { section: "Delivery", item: "Feature flags have owners and sunset dates; flag count is trending down" },
  { section: "Migrations", item: "Active migrations advance through written cutover gates with dual-run verification" },
  { section: "Migrations", item: "No dual-writes anywhere — CDC with reconciliation instead" },
  { section: "Migrations", item: "Decommissioned systems have tombstones, snapshots and verified-absence checks" },
  { section: "Incidents", item: "Severity matrix agreed; anyone can declare; IC role defined" },
  { section: "Incidents", item: "Every page links a runbook; runbooks tested by someone other than the author" },
  { section: "Incidents", item: "Postmortems blameless, within 48h, with owned action items that actually retire" },
  { section: "Resilience", item: "Restore drills run quarterly at production scale (backups proven, not assumed)" },
  { section: "Resilience", item: "Game days exercise failover within a declared blast radius" },
  { section: "Resilience", item: "Dependency map exists; control-plane and data-plane failure domains are separate" },
  { section: "On-call", item: "Pages per engineer per week tracked and trending down" },
  { section: "On-call", item: "Toil measured; automation backlog exists with capacity reserved to burn it down" },
  { section: "On-call", item: "Handovers written; post-incident recovery days are policy" },
  { section: "On-call", item: "Escalation is a timer, not a reflex; no page without a runnable action" },
];

/* ------------------------------------------------------------------ */
/* Glossary merge (runtime-deduped into /glossary)                     */
/* ------------------------------------------------------------------ */

export const OPS_GLOSSARY_EXTRA: Array<{ term: string; def: string }> = [
  { term: "SLO", def: "Service Level Objective: a target reliability threshold (e.g. 99.9% availability over 28 days) chosen to balance user trust against the cost of achieving it." },
  { term: "SLI", def: "Service Level Indicator: the measured signal an SLO is defined over — request success rate, latency percentile, data freshness." },
  { term: "SLA", def: "Service Level Agreement: an external contract with consequences (credits, penalties). SLOs are set tighter than SLAs so internal alerts fire before contractual breach." },
  { term: "Error budget", def: "The allowed unreliability implied by an SLO: (1 − target) of traffic over the window. Unreliable launches spend it; a spent budget freezes releases by policy." },
  { term: "Burn rate", def: "How fast the error budget is being consumed relative to the sustainable pace of 1.0. Multi-window alerts page when a fast short window confirms a sustained long window." },
  { term: "Golden signals", def: "Latency, traffic, errors and saturation — the four dashboard panels every service should expose (Google SRE)." },
  { term: "Incident Commander", def: "The single owner of an incident's decisions and timeline; explicitly not the person fixing things." },
  { term: "Blameless postmortem", def: "A written review that assumes everyone acted reasonably given the information and incentives they had, and targets the enabling conditions instead of individuals." },
  { term: "Runbook", def: "The tested, written procedure for operating or recovering a service — linked from every alert page it answers." },
  { term: "Toil", def: "Manual, repetitive, automatable operational work with no enduring value. SRE practice caps it (≈50% of time) and funds an automation backlog to retire it." },
  { term: "Game day", def: "A rehearsed failure exercise: inject a realistic scenario within a declared blast radius, practice recovery, and record the gaps." },
  { term: "Load shedding", def: "Deliberately dropping or degrading non-critical work under overload, in a pre-agreed order, to protect core user journeys." },
  { term: "Adaptive concurrency", def: "Limiting in-flight requests based on measured latency (e.g. gradient/AIMD) rather than a static rate — the service sheds load before queues explode." },
  { term: "Headroom", def: "Capacity deliberately left unallocated: the utilization ceiling below the knee where queues grow non-linearly, sized to absorb failover and bursts." },
  { term: "Little's Law", def: "L = λW: the average number of items in a system equals arrival rate × average time in system. The backbone of concurrency and queue math." },
  { term: "Erlang C", def: "The classical queueing model for waits in a multi-server system with Poisson arrivals; the probability of waiting explodes as utilization approaches 1." },
  { term: "Blast radius", def: "The set of users and components a failure can touch. Progressive delivery, bulkheads and region isolation are all blast-radius controls." },
  { term: "Canary analysis", def: "Automated statistical comparison of a new version's SLO signals against the stable fleet, gating each promotion step." },
  { term: "Progressive delivery", def: "Releasing through controlled exposure steps (canary %, cohorts, flags), each gated on user-visible signals, with instant rollback." },
  { term: "Feature flag", def: "A runtime switch separating deploy from release. Powerful for cohorts and kill switches; flag debt doubles tested surface, so flags need sunset dates." },
  { term: "Change data capture (CDC)", def: "Streaming a database's change log to downstream systems so replicas stay in sync through observable, reconcilable pipelines — the safe alternative to dual-writes." },
  { term: "Dual-write hazard", def: "Writing to two systems in one code path with no shared transaction: partial failures create silent drift. Replace with CDC or an outbox." },
  { term: "Cutover gate", def: "A written, verifiable condition that must pass before traffic shifts another increment in a migration." },
  { term: "Tombstone", def: "A suspended-and-recoverable state before hard deletion (e.g. sites restorable for 14 days) — the difference between an undo and an archaeology project." },
  { term: "Unit economics", def: "The cost of one unit of business (per request, per tenant, per order) — architecture decisions' shadow on the bill, tracked alongside growth." },
  { term: "Showback / chargeback", def: "Publishing each team's true cost (showback) or deducting it from their budget (chargeback). Showback first: trust before invoices." },
  { term: "RTO / RPO", def: "Recovery Time Objective: how long until service is restored. Recovery Point Objective: how much data loss is acceptable. Both are design inputs, tested by drills." },
  { term: "MTTD / MTTR", def: "Mean Time To Detect and to Recover — the two halves of incident cost. Alert quality moves the first; runbooks and rollback design move the second." },
  { term: "Symptom alerting", def: "Paging on user-visible symptoms (journey SLO burn) while cause alerts open tickets. The alert architecture that keeps pages rare, actionable and trustworthy." },
  { term: "Stabilization window", def: "A damping period an autoscaler requires before acting again — scale-down slower than scale-up. The controller is a feedback loop with delays; the window is what keeps it from flapping or stampeding." },
  { term: "Reconciliation job", def: "A scheduled comparison of two data stores (full-table hashes or keyed diffs) that proves a migration's parity or a CDC pipeline's zero-drift claim. The job that turns 'we think it synced' into evidence." },
  { term: "Rollback", def: "Returning to the previous known-good version in one rehearsed action. Designed, not improvised: expand-contract schemas, warm flags and one-button reversions are what make it real." },
];

export const OPS_SOURCES: Record<string, [string, string]> = {
  knight: ["SEC Administrative Proceeding 34-70694 (Knight Capital)", "https://www.sec.gov/litigation/admin/2013/34-70694.pdf"],
  gitlab: ["GitLab.com database incident report (2017)", "https://about.gitlab.com/2017/02/01/gitlab-dot-com-data-breach-incident/"],
  github: ["GitHub October 21 post-incident analysis", "https://github.blog/2018-10-30-oct21-post-incident-analysis/"],
  cf2019: ["Cloudflare outage post-mortem, 2 July 2019", "https://blog.cloudflare.com/cloudflare-outage-02-july-2019/"],
  fb2021: ["Meta engineering: more details about the October 4 outage", "https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/"],
  fastly: ["Fastly post-mortem analysis, June 8 outage", "https://www.fastly.com/post-mortem-analysis-june-8-outage"],
  atlassian: ["Atlassian post-incident review, April 2022 outage", "https://www.atlassian.com/blog/how-we-build/post-incident-review-april-2022-outage"],
  cf2023: ["Cloudflare control plane & analytics post-mortem, Nov 2023", "https://blog.cloudflare.com/post-mortem-on-cloudflare-control-plane-and-analytics-outage"],
  crowdstrike: ["CrowdStrike Channel File 291 root cause analysis (2024)", "https://www.crowdstrike.com/wp-content/uploads/2024/08/Channel-File-291-Incident-Root-Cause-Analysis-08.06.2024.pdf"],
  aws2021: ["AWS post-event summary, 7 December 2021", "https://aws.amazon.com/message/12721/"],
  aws2025: ["ThousandEyes analysis of the 20 October 2025 AWS outage", "https://www.thousandeyes.com/blog/aws-outage-analysis-october-20-2025"],
  cf2025: ["InfoQ: Cloudflare traces global outage to database permission change (Nov 2025)", "https://www.infoq.com/news/2025/11/cloudflare-global-outage-cause/"],
  srebook: ["Google SRE Book (2016) — SLOs, golden signals, toil", "https://sre.google/sre-book/table-of-contents/"],
  sreworkbook: ["Google SRE Workbook (2018) — error budgets & multiwindow alerting", "https://sre.google/workbook/table-of-contents/"],
  finops: ["FinOps Foundation framework — Inform, Optimize, Operate", "https://www.finops.org/framework/"],
};
