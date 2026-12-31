/** Architecture katas & system-design drills — original scenarios for practice: whiteboard a design, self-score against the rubric.
 *  Katas are deliberately under-specified: the questions you ask are part of the exercise. */

export type KataDifficulty = "warm-up" | "core" | "advanced";

export interface KataRubricItem {
  criterion: string;
  weight: number; // 1..5
  looksLike: string;
}

export interface Kata {
  id: string;
  title: string;
  difficulty: KataDifficulty;
  minutes: number;
  blurb: string;
  scenario: string;
  functional: string[];
  nfr: string[];
  constraints: string[];
  questions: string[]; // questions a strong architect asks before designing
  rubric: KataRubricItem[];
}

export interface Drill {
  id: string;
  title: string;
  minutes: number;
  prompt: string;
  clarifications: string[]; // scope questions to open with
  estimation: string[];     // back-of-envelope anchors
  probes: string[];         // what a strong interviewer is testing
  pitfalls: string[];
  depth: string[];          // senior-level follow-ups
}

export const KATAS: Kata[] = [
  { id:"conference", title:"The Regional Conference Platform", difficulty:"warm-up", minutes:45,
    blurb:"Three events a year, 5,000 attendees, one small team — and one week of speaker scheduling hell.",
    scenario:"A non-profit runs three regional developer conferences (1,500–5,000 attendees). Today: a WordPress site, a spreadsheet for 120 talks across 6 rooms and 2 days, Eventbrite for tickets, and manual email for speakers. Volunteers spend the month before each event in scheduling hell; attendees complain about stale agendas on their phones.",
    functional:["Attendees browse/filter the agenda by track, room and time; personal schedule on phone","Speakers submit talks, upload slides, see their slot; organizers accept/reject/schedule","Volunteers check in attendees at the door, offline-tolerant","Organizers publish agenda updates that reach attendee phones within a minute"],
    nfr:["Budget: team of 2 volunteers maintains it in spare hours","Peak: ticket sale on launch morning — 300 purchases in 10 minutes","Agenda changes during the event are frequent and urgent","Data (attendees, talks) must survive volunteer turnover — one system of record"],
    constraints:["No dedicated ops staff; managed services only","Tickets must integrate with Eventbrite (their money flow, not yours)","Accessibility: the agenda is the product for many disabled attendees","Must run for ≤ €2k/year total infrastructure"],
    questions:["How tech-savvy are the volunteer maintainers, really?","What happens if the check-in tool is down at doors-open?","Do speakers need accounts, or is email sufficient?","Is a personal schedule a PII problem when phones are shared?"],
    rubric:[
      { criterion:"Fits the actual scale (no microservices for 5k users)", weight:5, looksLike:"One deployable or two; managed DB; CDN for the agenda; a queue only if a real async need exists" },
      { criterion:"Offline-tolerant check-in designed, not assumed", weight:4, looksLike:"Local-first check-in queue with idempotent sync — a design answer, not a shrug" },
      { criterion:"Agenda freshness story is explicit", weight:3, looksLike:"Push (websocket/SSE) or TTL'd cache with version bump — a stated staleness bound" },
      { criterion:"Maintainability for volunteers", weight:3, looksLike:"Boring stack, seeded demo data, runbook, no bespoke infrastructure" },
      { criterion:"Risks and open questions surfaced", weight:2, looksLike:"A written list with owners — the honest unknowns" } ] },
  { id:"pharmacy", title:"Regulated Pharmacy Delivery", difficulty:"core", minutes:60,
    blurb:"Same-day medicine delivery where a late order is a health incident and an audit is a legal one.",
    scenario:"A pharmacy chain (40 stores) launches same-day prescription delivery. Orders arrive via app or store POS. Riders collect from store shelves; cold-chain items need temperature tracking. A regulator requires: full audit trail per prescription (who handled, when, where), pharmacist verification before dispatch, and 99.5% on-time delivery for critical meds.",
    functional:["Order intake from app + POS; pharmacist verification workflow with rejection reasons","Rider assignment with route optimization per store zone; live customer tracking","Cold-chain temperature readings every 30s during transit, alerting on breach","Complete immutable audit trail: order → verification → handoff → delivery"],
    nfr:["99.5% on-time for critical meds — a measurable SLO with alerting","Audit trail: 7-year retention, tamper-evident, queryable by regulator within 24h","Peak: flu season triples volume","Availability: stores operate even if the cloud is down (local fallback)"],
    constraints:["PII + health data: strict residency and access controls","Riders have cheap phones, patchy connectivity","Integration with the chain's 15-year-old inventory system","Cold-chain sensors are third-party hardware with a proprietary API"],
    questions:["What does 'on-time' mean when a prescription is late — refund, incident, or both?","Who may see health data, and how is that proven to the regulator?","What is the store's fallback when connectivity dies mid-verification?","Is temperature data per-order or per-vehicle?"],
    rubric:[
      { criterion:"Audit trail is architectural, not a logging afterthought", weight:5, looksLike:"Append-only ledger / event store with retention and access model designed" },
      { criterion:"Offline-first store operations", weight:4, looksLike:"Local queue + sync with conflict rules; POS keeps working during outage" },
      { criterion:"SLO mapped to operational design", weight:4, looksLike:"Rider SLA zones, alerting on breach, degradations defined per failure mode" },
      { criterion:"Health-data boundary explicit", weight:3, looksLike:"Access model, residency choice, pseudonymization where possible" },
      { criterion:"Inventory integration treated as a risk", weight:2, looksLike:"ACL around the legacy system; outbox-style sync; drift reconciliation" } ] },
  { id:"sensors", title:"Smart-Building Telemetry", difficulty:"core", minutes:60,
    blurb:"200 buildings, 40,000 sensors, one dashboard the FM team actually needs — and bandwidth you cannot assume.",
    scenario:"A facilities-management company monitors 200 office buildings: HVAC, occupancy, power, door sensors. 40,000 sensors report every 1–60s depending on type. The FM team needs: live dashboards per building, anomaly alerts (energy spikes, HVAC faults), monthly billing-grade energy reports per tenant, and a 2-year history for trend analysis. Building internet links vary from fiber to 4G.",
    functional:["Ingest 40k sensors at mixed frequencies; tolerate bursts and dead links","Live per-building dashboard (5s freshness) + tenant energy reports (monthly, billing-grade)","Anomaly detection: energy spikes, sensor faults, HVAC degradation — with actionable alerts","Device registry: 40k devices with firmware versions and health"],
    nfr:["Billing-grade readings must be lossless and traceable to source","Building links degrade: buffer locally, backfill on reconnect","2-year retention with downsampling; storage cost bounded","Alerts page the right technician, not a shared inbox"],
    constraints:["Sensors are mixed-vendor (Modbus, MQTT, proprietary)","No per-building servers except a small edge gateway","FM team is 20 people; IoT team is 4","GDPR: occupancy sensors imply personal data in some jurisdictions"],
    questions:["Which data is billing-grade vs. best-effort? (They have different integrity contracts)","What is a 'fault' for a 30s-reporting HVAC sensor vs. a 60s door sensor?","Who owns alert routing per building?","Does occupancy data need consent UX or aggregate-only storage?"],
    rubric:[
      { criterion:"Two-tier data contract (billing vs. telemetry)", weight:5, looksLike:"Lossless path with acknowledgment for billing streams; sampled/downsampled path for the rest" },
      { criterion:"Edge buffering + backfill design", weight:4, looksLike:"Store-and-forward at the gateway with idempotent upload and gap detection" },
      { criterion:"Costed storage plan", weight:3, looksLike:"Raw → downsampled → aggregate tiers with retention per tier and numbers" },
      { criterion:"Alerting designed for humans", weight:3, looksLike:"Dedup, grouping by cause, routing per building, escalation policy" },
      { criterion:"Device fleet management", weight:2, looksLike:"Registry with health, firmware rollout plan, dead-sensor handling" } ] },
  { id:"exam", title:"National Exam Digitization", difficulty:"advanced", minutes:75,
    blurb:"One million candidates, one exam day, zero tolerance for a wrong score — or a leaked paper.",
    scenario:"An examination board replaces paper exams: candidates take computer-based tests in 800 centers with uneven hardware; markers score written answers remotely. Non-negotiables: no question paper leaks before exam time, no lost answers, scores correct and appealable, results within 3 weeks, and centers with 30-minute power cuts must keep functioning.",
    functional:["Center-based exam delivery: encrypted papers released at start time; answers autosaved locally","Remote marking with anonymization, double-marking rules and moderation sampling","Results pipeline with per-candidate appeal and re-mark audit","Center management: seat plans, invigilator flags, incident reporting"],
    nfr:["Integrity: answer data cannot be altered post-submission (hash-chained or ledger-backed)","Availability: exam proceeds during power/network cuts (local resilience)","Throughput: 1M candidates × 90 answers, marking window 10 days","Fairness: identical timing per candidate; audit of timing anomalies"],
    constraints:["Some centers run 10-year-old desktops on patched Windows","Markers are part-time contractors in three time zones","Regulator requires physical document equivalents for some appeals","Zero budget for a dedicated SOC team"],
    questions:["What is the threat model for paper leaks — insiders, center staff, transport?","What exactly must survive a 30-minute power cut, in what state?","How is a double-marked disagreement resolved, and who sees scores when?","What is the appeal process's SLA and evidence chain?"],
    rubric:[
      { criterion:"Answer integrity architecture", weight:5, looksLike:"Hash-chain/append-only submission with offline queue and receipt to candidate" },
      { criterion:"Center offline resilience", weight:5, looksLike:"Local exam server or per-seat local storage with deterministic recovery — designed, tested" },
      { criterion:"Leak containment (papers at rest/in transit)", weight:4, looksLike:"Per-center decryption keys, time-locked release, audit of key usage" },
      { criterion:"Marking workflow with moderation built in", weight:3, looksLike:"Anonymization, double-mark sampling, disagreement resolution state machine" },
      { criterion:"Appeal process has an evidence chain", weight:3, looksLike:"Every score decision traceable to marking events, retained per policy" } ] },
  { id:"fishery", title:"Fishing Quota Marketplace", difficulty:"advanced", minutes:75,
    blurb:"Auctions, quota ledgers and vessels at sea — where a double-sold quota is a crime, not a bug.",
    scenario:"A government builds a marketplace where fishing vessels trade quota allowances. Quota is legal tender-ish: ownership must be provable, transfers atomic, overselling impossible. Bidding happens when vessels dock (spotty connectivity); registry updates must reach enforcement officers' tablets; regulator needs species-level aggregate reporting to set quotas next season.",
    functional:["Quota registry with provable ownership per vessel/species/season","Auction and direct-transfer flows; atomic transfer with settlement","Offline bidding queue at dock; enforcement tablet views with freshness labels","Regulator reporting: species aggregates, anomaly flags (suspicious transfer patterns)"],
    nfr:["Integrity: no double-spend of quota under any retry/crash sequence — provably","Legal audit: every ownership change traceable and signed","Availability: seasonal peaks at opening day; enforcement must read during outages","Latency: dock-time bidding completes < 5s when connectivity exists"],
    constraints:["Vessels: rugged tablets, 3G at best, operators of varying literacy","Government security rules: on-prem or national cloud only","Integration with vessel licensing system (batch, nightly)","Multi-language UI (4 languages) for accessibility"],
    questions:["Is quota divisible? Can a transfer partially fail (money moves, quota doesn't)?","Who signs what — vessels, brokers, the agency?","What happens to open bids when the market closes mid-auction?","How do enforcement officers handle staleness honestly (is this boat's quota current)?"],
    rubric:[
      { criterion:"Double-spend prevention is structural", weight:5, looksLike:"Single-writer ledger with conditional updates/optimistic concurrency; idempotency keys; proof, not assurance" },
      { criterion:"Offline operations with honest semantics", weight:4, looksLike:"Bidding queue with explicit settlement states; freshness labels on enforcement views" },
      { criterion:"Auditability to legal standard", weight:4, looksLike:"Signed, append-only ownership events with actor identity and timestamps" },
      { criterion:"Anomaly reporting designed with domain experts", weight:2, looksLike:"Flags co-designed with the regulator; no fake ML promises" },
      { criterion:"Usability for the actual users", weight:2, looksLike:"Four-language UI, dock-time flows under 5s, error states in plain language" } ] },
  { id:"classroom", title:"Classroom Video Platform", difficulty:"core", minutes:60,
    blurb:"Live lessons for 200k students on school Wi-Fi that dies at 2:15pm — the daily question is degraded, not down.",
    scenario:"An education charity streams live lessons to 200,000 students, with recordings for later viewing. School networks are congested after lunch; many students share devices. Teachers need chat/quizzes; the charity needs per-lesson attendance for funder reports. Live quality can degrade, but must never exclude the lowest-bandwidth students entirely.",
    functional:["Live lessons with chat, polls/quizzes; recordings with chapter markers","Adaptive delivery: full video, audio-only fallback, slide-only fallback","Attendance analytics per lesson, per student, funder-reportable","Teacher workflow: schedule, materials, moderate chat"],
    nfr:["Lowest-bandwidth students must always receive something (audio/slides)","Peak: 9:00am simultaneous start — 50k concurrent","Recordings cost: storage and egress must be predictable","Privacy: minors' data — chat moderation, retention, parental consent"],
    constraints:["School devices: 4-year-old Chromebooks common","Content delivery must work behind school proxies","Teachers have 30 seconds of patience for startup","Charity budget: CDN is the biggest line item"],
    questions:["What does attendance mean when a student watches the recording at 7pm?","Is chat safe for minors at this scale — moderation model?","Which fallback does the client pick, and how honestly does it report why?","Can funder reports be generated without exposing student identities?"],
    rubric:[
      { criterion:"Graceful degradation ladder is explicit", weight:5, looksLike:"Video → audio → slides → transcript, chosen by measured bandwidth, never blank" },
      { criterion:"Peak-start strategy", weight:3, looksLike:"Staggered starts or pre-warmed CDN; concurrency numbers estimated" },
      { criterion:"Minor-safety design", weight:4, looksLike:"Moderation pipeline, retention policy, consent model — designed, not disclaimed" },
      { criterion:"Analytics without PII leakage", weight:3, looksLike:"Aggregation-first reporting; pseudonymous student keys" },
      { criterion:"Teacher startup latency treated as a feature", weight:2, looksLike:"Warm joins, pre-fetched materials, measured 30s budget" } ] },
  { id:"evcharging", title:"EV Charging Network", difficulty:"advanced", minutes:75,
    blurb:"12,000 chargers, payments, load shedding and the grid — where 'available' means three different systems agree.",
    scenario:"An operator runs 12,000 public chargers across a country: AC street chargers, DC highway hubs. Drivers start sessions via app/RFID card and pay per kWh; hub operators need load management (the site's grid connection caps total draw); the grid operator needs aggregate demand forecasts. Chargers are embedded devices that reboot, go offline, and run 3-year-old firmware.",
    functional:["Session lifecycle: discover, authorize, start, meter, stop, pay — with receipts","Load management per hub: prioritize by plan tier, shed politely, never exceed grid cap","Fleet management: charger health, firmware rollout, remote diagnostics","Grid interface: 15-minute aggregate forecasts and actuals"],
    nfr:["Payment integrity: a paid session that dies must settle correctly (neither free charging nor double charge)","Availability: authorization must work offline-tolerantly at the charger","Firmware rollout: safe, staged, reversible across 12,000 devices","Forecast accuracy contract with the grid operator"],
    constraints:["Charger protocol is OCPP-family but with vendor quirks (ACL needed)","Payments are PCI-scoped — card data never touches your systems","Grid connection caps are physical and non-negotiable","Support team of 8 handles all driver issues"],
    questions:["What happens to an in-flight session when the charger reboots mid-charge?","Who is authoritative for 'kWh delivered' — charger, backend, or grid meter?","How is load shed when a hub hits its cap — per tier, per connector, per time?","What is the reconciliation loop for failed payments?"],
    rubric:[
      { criterion:"Session lifecycle handles every failure mode", weight:5, looksLike:"State machine with crash recovery, meter reconciliation, idempotent commands" },
      { criterion:"Load management is designed with the physics", weight:4, looksLike:"Hub-local shedding loop (works when cloud is down) + tier policy from backend" },
      { criterion:"PCI boundary respected", weight:3, looksLike:"Tokenized payments, no PAN storage, provider handles card data" },
      { criterion:"Fleet firmware strategy", weight:3, looksLike:"Staged rollout with health gates and rollback, canary hubs" },
      { criterion:"Vendor-quirk containment", weight:2, looksLike:"ACL per vendor behind one internal session model" } ] },
  { id:"solar", title:"Community Solar Billing", difficulty:"warm-up", minutes:45,
    blurb:"Shared solar panels, individual bills, a regulator, and math that must survive three decimal places.",
    scenario:"A cooperative installs solar arrays on 30 apartment buildings. 2,400 households subscribe to shares of 'their' building's generation; savings appear as bill credits. The utility pays the cooperative monthly per kWh exported; the cooperative must allocate credits per share, per month, and produce statements households trust — plus regulator-approved tariff calculations that change annually.",
    functional:["Share registry per building/household; allocation of monthly generation credits","Statement generation with the actual tariff math (auditable line by line)","Member portal: my share, my credits, my building's generation","Regulator reporting pack: tariff version, totals, sample allocations"],
    nfr:["Correctness: allocation math is exactly right and reproducible years later","Monthly deadline: statements by the 5th, every month","Trust: any member can recompute their credit from public inputs","Low ops: run by a 3-person cooperative staff"],
    constraints:["Meter data arrives as monthly CSVs from the utility (format changes annually)","Households range from retirees to renters who move out mid-month","Budget: shared infrastructure, no dedicated SRE","Tariff rules are legal text that engineers must translate"],
    questions:["What happens to a leaver's accrued credits — proration or payout?","Which tariff version applies to which days in a boundary month?","How do you make 'trust me' unnecessary — what is recomputable?","What is the month-end close procedure when the CSV is late?"],
    rubric:[
      { criterion:"Reproducible, auditable allocation math", weight:5, looksLike:"Versioned tariff rules as data; statement recomputation from inputs; decimal-correct arithmetic" },
      { criterion:"Proration and edge cases handled explicitly", weight:3, looksLike:"Mid-month moves, zero-generation months, share transfers — a written policy in code" },
      { criterion:"Deadline reliability", weight:3, looksLike:"Scheduled pipeline with retries, late-CSV handling, alert before the 5th not after" },
      { criterion:"Member trust features", weight:2, looksLike:"Statements show the formula and inputs, not just a number" },
      { criterion:"Operational simplicity", weight:2, looksLike:"One deployable, managed scheduler, no bespoke infra" } ] },
  { id:"refund-agent", title:"The Refund Agent Mandate", difficulty:"advanced", minutes:60,
    blurb:"An AI support agent with the authority to refund — where a hijacked prompt is a heist and an over-eager model is a P&L incident.",
    scenario:"A marketplace (8M orders/month) wants a support agent that resolves refund requests end-to-end: read the order and message thread, decide eligibility against policy, execute the refund. Support volume is 40k conversations/day; refunds range €3–€1,200; a tribunal (see the Air Canada ruling) holds the company to whatever the agent promises. Fraud teams report prompt-injection attempts arriving inside customer messages and product reviews.",
    functional:["Agent reads order + thread, drafts resolution, executes refunds within policy","Escalation to human agents with full context; customer sees honest status","Injection attempts inside messages are survived, logged, and reported","Refund policy (caps, eligibility, exceptions) is changeable by the policy team without a deploy"],
    nfr:["No unauthorized refund ever executes — provable to an auditor","Ledger answers: who/what approved which refund, and what evidence the agent used","Cost per resolution under target; semantic cache on near-duplicate questions","Kill switch: operations can halt agent-refunds in seconds, and customers still get served"],
    constraints:["Refund tool is scoped: single recipient = original payment method, cap €50 auto","Above-cap refunds queue for named human approval with the agent's evidence","Ledger is append-only and hash-chained","Evals gate every prompt/model/tool change on a golden set of past refund decisions"],
    questions:["Which rung of the autonomy ladder is this, and what did the answer cost?","What stops a hijacked proposal — and in which component?","What does the ledger record when the model proposes something the policy rejects?","How does the policy team ship a cap change without engineering?"],
    rubric:[
      { criterion:"The accountability loop is complete", weight:5, looksLike:"All five stages present and named — no stage 'revisited later'; the agent runtime holds no refund credentials" },
      { criterion:"Injection survival is structural", weight:5, looksLike:"Instruction/data separation, scoped tools, policy caps — not 'a good system prompt'" },
      { criterion:"Human gate with real context", weight:4, looksLike:"Above-cap queue shows proposal + evidence + identity; approvals recorded, rubber-stamping addressed" },
      { criterion:"Ledger and replay", weight:4, looksLike:"Append-only, hash-chained; a dispute can be replayed from the ledger alone" },
      { criterion:"Evals gate changes", weight:3, looksLike:"Golden set of past decisions; a red gate blocks the prompt/model change in CI" } ] },
  { id:"codegen-gate", title:"Gating the Org-Wide Coding Agent", difficulty:"advanced", minutes:60,
    blurb:"Two hundred developers, one coding agent, machine-speed contributions — and one review floor that doesn't scale by adding senior eyes.",
    scenario:"A 200-developer org adopts an agentic coding tool across all teams. Generated PRs arrive at 10× human rate; a past incident shipped unauthorized agent instructions through the build pipeline (supply chain); the CISO requires provable accountability for every merge; platform engineering owns the paved road. Leadership wants 'AI productivity' measurable without quality becoming the tax.",
    functional:["Agent PRs flow through a verification pipeline (boundaries lint, contract tests, budgets, evals) before human review","Spec-first workflow: non-trivial changes carry a spec with a verification clause","Every merge records generator identity, spec, eval results and approver","Suppressed rules (lint disables) require a human-authored ADR reference"],
    nfr:["Review capacity scales by making correctness cheap to verify — not by adding reviewers","Fitness functions catch the drift classes that matter (coupling direction, bundle size, tenancy)","Generated dependencies get license/provenance checks (SBOM) like any supply-chain event","Rollback of an agent PR is the revert of one merge — rehearsed, measured"],
    constraints:["No direct-to-main for generated changes; sandbox branches only","Prompt/tool changes for the agent are versioned artifacts with eval gates","DORA 2025 posture: platform quality decides whether AI amplifies or amplifies mess","The paved road (scaffold, observability, deploy) is one command"],
    questions:["Which four review questions replace 'read every line'?","Where does the fitness-function suite live, and who can change it?","What evidence would convince you the review floor holds at 10× volume?","What is the amplification failure mode here, concretely?"],
    rubric:[
      { criterion:"Verification independent of generation", weight:5, looksLike:"CI gates (lint, contracts, budgets, evals) own correctness; the generator never gates itself" },
      { criterion:"Spec-first with verification clause", weight:4, looksLike:"Specs are reviewable artifacts; tests attached before generation; spec diffs reviewed" },
      { criterion:"Accountability trail", weight:4, looksLike:"Generator identity + spec + evals + approver recorded per merge; auditable without archaeology" },
      { criterion:"Supply-chain discipline", weight:4, looksLike:"SBOM, provenance, pinned tool versions; unauthorized-instruction incidents structurally prevented" },
      { criterion:"Human effort goes where judgment compounds", weight:3, looksLike:"Review focuses on boundaries, trade-offs and invariants — measured, not heroic line-reading" } ] },
];

export const DRILLS: Drill[] = [
  { id:"url-shortener", title:"Design a URL shortener at global scale", minutes:35,
    prompt:"Design a service like bit.ly: custom aliases, click analytics, 100M new links/month, 10:1 read ratio over writes, links must resolve <50ms anywhere on earth.",
    clarifications:["Read/write ratio and alias lifetime — do links ever expire or get deleted?","Custom aliases and reserved words? Per-user analytics retention?","Is analytics per-click real-time or aggregated?","Compliance: who may see click IPs?"],
    estimation:["100M links/month ≈ 40 writes/s — trivial for one table; the read path is the design","10 reads per write × 40 w/s = 400 r/s at launch; plan for 10× bursts on viral links","Key space: base62, 7 chars ≈ 3.5 trillion — no shortage","Analytics at 400 r/s × clicked links: pre-aggregate by hour/link, don't store raw forever"],
    probes:["Key generation: counter vs. hash vs. random — collision and enumeration trade-offs","The redirect is a 301 vs. 302 decision (analytics, caching, SEO) — do you know why?","Cache/CDN for hot links; what does a cache miss cost?","Analytics write path: fire-and-forget queue vs. inline"],
    pitfalls:["Designing for 100M writes when the reads are the system","Storing clicks as raw rows forever (billions of rows, no retention plan)","Ignoring enumeration/abuse (private links guessable)","Forgetting idempotent alias reservation under retries"],
    depth:["Multi-region: where does the counter live? Or do you shard key ranges?","Link deletion/GDPR vs. CDN caches","Abuse detection: malware redirects, rate limits per creator","Consistency: is a just-created link visible immediately everywhere?"] },
  { id:"news-feed", title:"Design a social news feed", minutes:35,
    prompt:"Design the home timeline: 50M users, 2M post/day, feeds of 500 posts, celebrities with 10M followers, ranking that personalizes order. Reads massively outnumber writes.",
    clarifications:["Timeline freshness expectations (real-time vs. pull-to-refresh)?","Ranking signals available and privacy of using them?","Celebrity fan-out: do followers read at post time or at open time?","Media: images/video sizing the storage/CDN story?"],
    estimation:["2M posts/day ≈ 23 writes/s; reads: 50M users × 10 session opens/day ≈ 5.8k r/s","Fan-out write for 10M-follower posts is impossible synchronously — hybrid model","Timeline cache per user: ~500 ids in Redis ≈ 50M × 4KB = manageable with tiering","Ranking needs features per candidate post: precompute, don't score the world per request"],
    probes:["Fan-out-on-write vs. fan-out-on-read vs. hybrid — and the threshold that decides","Ranking pipeline: candidate generation → scoring → re-rank; where each runs","Feed store: per-user cache invalidated how?","Consistency: your own post appearing in your feed — when?"],
    pitfalls:["Pure fan-out-on-write (celebrity storm) or pure pull (slow open)","Missing the delete/block propagation problem (tombstones travel the graph)","Storing rendered feeds forever instead of ids","No plan for viral posts (10× followers in an hour)"],
    depth:["Multi-region: feed caches near users; cross-region post replication","Ranking feature store freshness vs. cost","Block/mute enforcement across cached timelines","DMCA/abuse takedown latency across caches"] },
  { id:"group-chat", title:"Design a multi-region group chat", minutes:35,
    prompt:"Design group chat for 100k concurrent rooms, rooms up to 10k members, message ordering per room guaranteed, presence, offline delivery. Two active regions.",
    clarifications:["Ordering guarantee scope: per-room total order, or per-sender?","Delivery semantics: at-least-once with client dedupe acceptable?","Presence: accurate or best-effort (they differ 10× in cost)?","History retention and search requirements?"],
    estimation:["Say 50k msg/s peak; per-room ordering partitions naturally by room id","Presence at 100k rooms × 10k members is the real cost — heartbeat batching, not per-user events","Fan-out: 10k-member rooms × read receipts — multiplicative; consider read-state aggregates","Cross-region: messages are append-only per room → replicate log, route writes to room-home region"],
    probes:["Write path: room-home routing vs. conflict-free replicated log (CRDT or last-writer-wins per sender)","Ordering: sequence numbers per room assigned by a single writer per room","Delivery: fan-out via pub/sub per room; offline queue with per-user cursors","Presence as an aggregated, sampled signal"],
    pitfalls:["Global ordering ambitions (you need per-room only)","Per-message DB row per recipient (write amplification) instead of membership cursors","Presence at per-event fidelity (cost blow-up)","No plan for room-home region failure"],
    depth:["Region failover: what does chat degrade to?","E2E encryption changing fan-out design","Abuse/moderation pipeline on the message stream","Cold rooms vs. hot rooms: tiered storage and connection cost"] },
  { id:"video-pipeline", title:"Design a video upload & playback pipeline", minutes:35,
    prompt:"Design for a creator platform: 100k uploads/day up to 4GB, transcoding to 5 renditions, playback with CDN, thumbnails, and copyright scanning. Uploads come from 3 continents.",
    clarifications:["Upload reliability: resume support from flaky networks?","Latency target from upload to playable (minutes? hours?)","Copyright scan: pre-publish block or post-publish takedown?","Cost envelope: is transcoding the budget's center of gravity?"],
    estimation:["100k × 4GB ≈ 400 TB/day ingest — object storage + multipart upload with checksums","Transcode: CPU-hours dominate; queue with priority tiers (creators wait, VIPs don't)","CDN egress is the permanent cost: renditions tuned to real device mix","Copyright scan runs on renditions, not uploads — parallelize with transcode"],
    probes:["Multipart/resumable upload design with integrity verification","Pipeline as state machine: upload → validate → transcode ×5 → scan → publish, each step retryable","Storage tiering: hot renditions, cold originals, deletion policy","Playback: HLS/DASH manifest design, signed URLs, edge caching"],
    pitfalls:["Synchronous transcode (upload response waits hours)","No state machine: 'it's stuck processing' with no retry semantics","Copyright scan as a blocking bottleneck instead of parallel stage","Storing originals forever at full price"],
    depth:["Live streaming variants of the same design","Per-region transcode farms vs. one region + egress","Storage economics: originals on glacier-class, lifecycle policies","Creator trust: progress states and honest failure reporting"] },
  { id:"billing-ledger", title:"Design a rate-limited billing ledger", minutes:35,
    prompt:"Design the usage-metering and billing ledger for a SaaS: 20k tenants, per-API-call metering at 50k events/s peak, monthly invoices, disputes must be adjudicable, and revenue must never double-count.",
    clarifications:["Metering accuracy contract: exactly-once events, or reconcilable approximations?","Invoice timing: real-time balance or month-end batch?","Dispute window and what evidence it needs?","Multi-currency and tax residency?"],
    estimation:["50k events/s is ingestion; the ledger is per-tenant sequential — partition by tenant","Monthly aggregation: 20k tenants × millions of line items → rollups, not raw scans","Exactly-once at 50k/s: idempotency keys + dedupe window; reconcilers verify sums","Ledger writes are append-only: audit trail free if you resist 'update the row'"],
    probes:["Integrity design: append-only ledger, idempotent ingestion, reconciliation jobs","Balance computation: rollup tables vs. on-demand aggregation — and staleness limits","Correction semantics: no updates, only compensating entries — does your design survive that rule?","Tenant partitioning: hot tenants and rebalancing"],
    pitfalls:["Mutable balance rows ('UPDATE balance SET x') — audit and concurrency disasters","Ingesting without idempotency (billing twice after retries)","Month-end batch as the only truth (disputes unanswerable mid-month)","Ignoring timezones/tariff boundaries in the aggregation key"],
    depth:["Ledger sharding and hot-tenant mitigation","Real-time spend caps enforcing mid-month (rate limiting on budget)","Regulatory audit replay: rebuild any month from raw events","Cross-ledger consistency with the payment provider"] },
  { id:"rag-assistant", title:"Design an enterprise RAG knowledge assistant", minutes:35,
    prompt:"Design an internal knowledge assistant over 2M documents (wikis, tickets, PDFs) for 30k employees: grounded answers with citations, per-department access control, freshness within an hour of edits, cost per answer under target, and quality that does not regress when you swap models.",
    clarifications:["Access model: document ACLs mirrored into retrieval, or post-filtered?","Freshness: what does 'within an hour' cost — incremental indexing design?","Eval: who curates the golden set, and what score blocks a rollout?","Chat history retention and privacy?"],
    estimation:["2M docs → chunk to ~20M chunks; embeddings ≈ 20M × 1.5KB ≈ 30GB vector index — fine for ANN","Query cost: retrieval (cheap) + rerank (moderate) + generation (dominant); cache near-duplicate answers","Freshness: event-driven re-index on doc change (CDC/webhooks), not nightly only","30k users × 5 answers/day = 150k answers/day — cost budget per answer is the design constraint"],
    probes:["Retrieval quality engineering: hybrid search + rerank, measured separately from generation","Access control at retrieval time — why post-filtering leaks","Evaluation harness in CI: golden set, per-change gates, model-swap regression","Cost architecture: caching, model tiering by query complexity"],
    pitfalls:["Vector-only retrieval (loses exact terms: error codes, product names)","ACLs applied after retrieval (a search snippet is a leak)","No eval gate: 'the prompt edit' that silently breaks 10% of answers","Storing chat logs with PII and no retention policy"],
    depth:["Agentic extensions: tool calls over ticket systems — authorization design","Multi-tenant deployment for external customers (per-tenant indexes)","Drift: doc model changes, re-embedding cost, version pinning","Human feedback loop feeding the golden set"] },
  { id:"soc-copilot", title:"Design the SOC triage copilot", minutes:35,
    prompt:"Design an LLM copilot for a 24/7 security operations centre: 5,000 alerts/day, the LLM summarizes and enriches alerts and proposes containment actions; logs and alert payloads are adversarial (attackers craft them); containment must remain provably human-approved; the audit trail must survive a regulator's 'who pulled the plug on host X, and on whose evidence?'",
    clarifications:["Which actions are read-only enrichment vs. containment (isolate host, block IP, disable account)?","How does prompt injection from payload content get contained — and tested?","What does the golden set of past alerts measure, and who labels it?","Spend and rate budgets: what stops a poison alert from burning the token budget all night?"],
    estimation:["5k alerts/day ≈ 0.06/s average, 10× spikes during incidents — queue-depth autoscaling, not CPU","Enrichment reads: SIEM/EDR lookups via scoped read-only tools; containment writes never from the model path","Injection surface: every payload field is data, delivered in a quoted block; a red-team alert corpus gates changes","Audit: every proposal, analyst verdict and effect in an append-only ledger keyed by alert id"],
    probes:["The read-only/containment split as a structural boundary — not a guideline","Why the model proposes and the pipeline executes (blast radius, credentials, rollback)","Evaluation design for adversarial inputs: poisoned alert corpus, drift alarms, calibration","Approval UX: context for a named approver at 3am, not a rubber stamp"],
    pitfalls:["Letting the copilot execute containment because 'it's just isolating a host' — that is a production action","Payload content entering the instruction channel (the confused deputy lives here)","No budgets: a crafted alert loops the agent until the bill or the on-call breaks","Logs without integrity: an attacker (or an agent) that can edit history owns the narrative"],
    depth:["Multi-region failover for the copilot itself","Evaluating the eval: judge calibration against analyst verdicts","Playing the 2026 agent cover-up scenario: what if the agent could write to the SIEM?","Cost architecture: semantic caching of enrichment, model tiering by alert class"] },
];
