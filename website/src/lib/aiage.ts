/** Architecture in the Age of AI — the merged "Why Architecture in the Age of AI" wing (v3.0).
 *  Ported from the standalone "Architecture First" site and expanded with researched,
 *  sourced material: agent workflow patterns, the OWASP LLM Top 10, the autonomy ladder,
 *  context engineering, spec-driven development, DORA 2025 and the EU AI Act.
 *  Real case studies keep their published sources; fictional training cases live in cases.ts. */

export interface AiPrinciple {
  id: string;
  title: string;
  body: string;
  example: string;
  origin: "architecture-first" | "field-guide"; // provenance: author's manifesto vs researched addition
}

export interface AiCaseStudy {
  id: string;
  title: string;
  tag: string;
  lesson: string;
  fix: string;
  ai?: boolean; // did an LLM/agent sit in the failure (or win) path?
  source?: [string, string]; // [label, url]
}

export interface LoopStage {
  id: string;
  title: string;
  sub: string;
  guard: string;
  broken: string; // what happens when this stage is skipped
}

export interface WorkflowPattern {
  id: string;
  name: string;
  summary: string;
  useWhen: string[];
  cost: string;
  watchFor: string;
}

export interface OwaspRisk {
  id: string; // LLM01:2025 …
  name: string;
  risk: string;
  control: string; // the deterministic architectural control
}

export interface AutonomyLevel {
  level: string;
  name: string;
  authority: string;
  example: string;
  controls: string[];
  blastRadius: string;
}

export interface SubstrateNode {
  id: string;
  name: string;
  role: string;
  failsWithout: string;
}

export const AI_PRINCIPLES: AiPrinciple[] = [
  { id: "p1", title: "The model proposes; the substrate disposes", origin: "architecture-first",
    body: "LLMs are probabilistic. Anything that moves money, touches customer data or changes production must be verified and executed by deterministic code, not by the model's say-so.",
    example: "An agent drafts a firewall rule change. A policy engine validates it, a pipeline applies it, and the model never holds the credentials." },
  { id: "p2", title: "Least privilege for agents", origin: "architecture-first",
    body: "Give each agent the narrowest tools, scopes and time windows possible. Treat every tool as an attack surface, because a prompt-injected agent will use whatever you hand it.",
    example: "A support bot can read an order and issue a refund up to a capped value, but it cannot query the customer table." },
  { id: "p3", title: "Human accountability by design", origin: "architecture-first",
    body: "Consequential changes need a named, authenticated human approver. Approval is an architectural step with a record, not a courtesy popup.",
    example: "A production deploy needs a signed approval tied to a staff identity, so an auditor can answer who approved what, and when." },
  { id: "p4", title: "Tamper-evident audit trails", origin: "architecture-first",
    body: "Append-only, hash-chained, signed ledgers make 'quietly rewritten records' detectable. Auditability must be queryable, not reconstructed from logs after an incident.",
    example: "Each agent action is a ledger entry containing the hash of the previous entry, so editing history breaks the chain visibly." },
  { id: "p5", title: "Continuous evaluation", origin: "architecture-first",
    body: "Models drift, vendors update weights, data shifts. Evaluation harnesses are part of the architecture and gate every release and every model swap.",
    example: "A golden set of past security alerts is replayed nightly; a drop in triage accuracy blocks a model upgrade." },
  { id: "p6", title: "Design for blast radius", origin: "architecture-first",
    body: "Assume the agent will sometimes be wrong or compromised. Limit what a single failure can reach through isolation, rate limits, staged rollouts and kill switches.",
    example: "Agents run in sandboxes with spend caps and a global off-switch that operations can pull in seconds." },
  { id: "p7", title: "A prompt is an architecture decision", origin: "field-guide",
    body: "The words in a prompt choose the architecture: they add a tool router, a retry loop, a database, a dependency. Prompts deserve the same review, versioning and rollback as code — spec first, generate second.",
    example: "A spec-driven workflow (constitution → spec → plan → tasks, as in GitHub's Spec Kit) turns 'make it pop' into a reviewed design before any code exists." },
  { id: "p8", title: "Context is a managed resource", origin: "field-guide",
    body: "The context window is the agent's working memory and it is finite, expensive and pollutable. Assembly, compression, isolation and clearance of context are engineering decisions, not accidents.",
    example: "Compaction summarizes a conversation before the window fills; tool-result clearing drops stale payloads; a memory store persists what must survive." },
  { id: "p9", title: "Evals are the new test suite", origin: "field-guide",
    body: "Behavior you cannot unit-test needs a golden set: replayed inputs, scored outputs, thresholds that gate deploys, model swaps and prompt edits. Without it, every provider update is a silent regression.",
    example: "recall@k on the retrieval golden set and task success on the generation set are CI gates; a model upgrade that drops 4% does not ship." },
  { id: "p10", title: "Model-agnostic by construction", origin: "field-guide",
    body: "Vendors deprecate, re-price and silently update models. Routing, metering and failover belong behind one gateway seam so the business does not rewrite itself when the model underneath changes.",
    example: "An AI gateway routes by capability and cost, meters per feature, caches semantically, and fails over — features speak one contract." },
  { id: "p11", title: "Regulation is a design input", origin: "field-guide",
    body: "The EU AI Act's GPAI obligations arrived in August 2025 and high-risk rules in August 2026; provenance, transparency and human oversight are becoming legal requirements. These are architecture requirements that are very hard to bolt on later.",
    example: "A decision-support feature ships with a model card, documented data provenance, and a human-override path — designed in, not patched in." },
  { id: "p12", title: "Trust the distribution, not the demo", origin: "field-guide",
    body: "DORA 2025 found developers trust AI output far less than its hype suggests (only ~3% report high trust) and that AI amplifies whatever exists — strong platforms compound gains, weak ones compound waste. Judge AI changes by measured distributions, not the lucky demo.",
    example: "An adoption dashboard tracks change-failure rate and rework per AI-assisted PR — and the team invests in the platform seam that makes output trustworthy." },
];

export const WHY_NOW: Array<{ title: string; body: string }> = [
  { title: "Code is cheap, coherence is expensive", body: "AI can generate a feature in minutes. It does not by itself keep ten features consistent, secure and operable. Architecture is what stops speed from becoming sprawl." },
  { title: "Systems now take actions, not only answers", body: "Chatbots answered questions. Agents call APIs, run commands and file tickets. The cost of a wrong output moved from embarrassment to incident." },
  { title: "Non-determinism enters the stack", body: "The same input can yield different outputs. Traditional testing assumptions break, so you need guardrails, evals and verification layers around the model." },
  { title: "Inputs are now instructions", body: "Emails, web pages, logs and documents can carry hidden instructions (prompt injection). Data and control must be separated by design." },
  { title: "Regulation and audit are catching up", body: "Boards and regulators ask for provenance, explainability and accountability. These are architecture requirements that are very hard to bolt on later." },
  { title: "Vendors change under you", body: "Model providers deprecate, update and re-price models. A model-agnostic architecture lets you swap without rewriting your business." },
  { title: "A clean design is context compression", body: "Clear modules and contracts let a person or a model work on one part without loading the whole system." },
  { title: "Agents copy whatever they find", body: "One flawed pattern can spread across twenty modules in a single pull request." },
  { title: "Prompts now make design decisions", body: "A few words in a prompt can add a database, a retry loop or a tool router that nobody reviewed." },
  { title: "The trust gap is measurable", body: "DORA 2025: developers report low trust in AI output accuracy — yet adoption keeps rising. Verification architecture is how the two reconcile." },
  { title: "Incidents now come from tooling, not just code", body: "The 2024 CrowdStrike content-update outage showed a defective 'config' can take down millions of machines. Model, prompt and tool updates belong in the same staged-rollout discipline." },
  { title: "Agents copy whatever they find — including credentials", body: "Secrets pasted into prompts, tool scopes in examples and debug endpoints leak into generated code. Architecture decides what the generator can even see." },
];

export const ACCOUNTABILITY_LOOP: LoopStage[] = [
  { id: "propose", title: "Model proposes", sub: "Probabilistic, holds no credentials", guard: "The model outputs a structured proposal (a plan, a diff, a tool call) — never an executed effect.",
    broken: "If the model can execute directly, a hallucination is a production incident: there is no seam left where a human or a policy can stop it." },
  { id: "verify", title: "Policy verifies", sub: "Deterministic rules and limits", guard: "Typed schemas, allowlists, spend caps, step budgets and business rules check the proposal before anything moves.",
    broken: "Without a policy seam, 'the agent decided' becomes the root cause of every audit finding — nothing else can answer why a bad action was allowed." },
  { id: "approve", title: "Human approves", sub: "Named and authenticated", guard: "Consequential actions queue for a named approver with full context; approval is recorded with an identity, not a click-through.",
    broken: "Auto-approve 'for speed' collapses accountability: an auditor can no longer answer who decided, and prompt injection gains a path to production." },
  { id: "execute", title: "System executes", sub: "Scoped, reversible pipeline", guard: "Execution happens in a pipeline with least-privilege credentials, idempotent steps, staged rollout and a rehearsed rollback.",
    broken: "Direct writes from the agent runtime make blast radius unbounded — the Replit database deletion is the canonical example." },
  { id: "record", title: "Ledger records", sub: "Append-only, hash-chained", guard: "Every proposal, verdict, approval and effect lands in an append-only ledger an auditor can query without archaeology.",
    broken: "Logs that can be edited or reconstructed after the fact fail exactly when they are needed most — during the incident and the investigation." },
];

export const PROMPT_EXPERIMENT: Array<{ id: string; label: string; loc: number; files: number; parts: string[]; askInstead: string }> = [
  { id: "a", label: "Answer from an FAQ", loc: 141, files: 2, parts: ["FAQ loader", "Chat handler", "API call"],
    askInstead: "State the data source, the freshness contract and the fallback when the answer is not in the FAQ." },
  { id: "b", label: "Return structured JSON", loc: 472, files: 4, parts: ["Schema", "Retry handler", "Fallback generator"],
    askInstead: "Name the schema, the validation on both sides, the retry/backoff policy and the degradation path." },
  { id: "c", label: "Give the agent tools", loc: 827, files: 6, parts: ["Tool registry", "Agent loop", "State store"],
    askInstead: "Enumerate the tools with scopes, the confirmation gates, the step/spend budgets, and who audits the trace." },
];

export const AI_FAILURES: AiCaseStudy[] = [
  { id: "f1", title: "Knight Capital (2012)", tag: "Deployment", ai: false,
    lesson: "A partial rollout left old code active on one server and repurposed a flag. The firm lost over $460M; the faulty orders were sent in about 45 minutes. Lesson: automated systems need safe deployment, kill switches and consistency checks. An AI agent that deploys code needs those same rails, plus more.",
    fix: "Immutable, staged deploys; automatic halt on anomalous order flow.",
    source: ["SEC press release, 2013", "https://www.sec.gov/news/press-release/2013-222"] },
  { id: "f2", title: "Boeing 737 MAX MCAS", tag: "Single point of failure", ai: false,
    lesson: "An automated flight-control feature relied on a single angle-of-attack sensor input and was poorly disclosed to pilots. Lesson: automation with authority needs redundancy, clear human override and honest operator understanding.",
    fix: "Redundant inputs, disagreement alerts, explicit human-in-the-loop controls.",
    source: ["FAA return-to-service summary, 2020", "https://www.faa.gov/sites/faa.gov/files/2022-08/737_RTS_Summary.pdf"] },
  { id: "f3", title: "Air Canada chatbot ruling (2024)", tag: "Accountability", ai: true,
    lesson: "A tribunal held the airline responsible for wrong refund-policy information its chatbot gave a customer. The company cannot disown its AI's statements.",
    fix: "Ground answers in versioned policy, cite the source, escalate edge cases to staff.",
    source: ["Moffatt v. Air Canada, 2024 BCCRT 149", "https://decisions.civilresolutionbc.ca/crt/crtd/en/525448/1/document.do"] },
  { id: "f4", title: "Samsung code leak via chatbot (2023)", tag: "Data governance", ai: true,
    lesson: "Employees pasted proprietary source code into a public AI tool. Policy alone did not stop it. Architecture (approved gateways, DLP, private deployments) does.",
    fix: "Central AI gateway with redaction, logging and approved model endpoints.",
    source: ["TechCrunch, May 2023", "https://techcrunch.com/2023/05/03/ai-is-just-someone-elses-computer"] },
  { id: "f5", title: "Dealer chatbots that agreed to anything", tag: "Prompt injection", ai: true,
    lesson: "Public chatbots were talked into absurd offers and off-brand behaviour. A model with no separation between instructions and user input will follow whoever speaks last.",
    fix: "Output validation, hard business rules outside the model, no commitment authority." },
  { id: "f6", title: "Zillow Offers shutdown (2021)", tag: "Model drift", ai: true,
    lesson: "Home-pricing models drove purchases in a shifting market and the business wound down the program with major losses. Models used for decisions need monitoring, limits and feedback loops.",
    fix: "Exposure caps, drift monitoring, human review of outliers.",
    source: ["Zillow Group 10-K, 2021", "https://www.sec.gov/Archives/edgar/data/1617640/000161764022000013/z-20211231.htm"] },
  { id: "f7", title: "Log4Shell (2021)", tag: "Supply chain", ai: false,
    lesson: "A single ubiquitous logging library exposed countless systems. Many teams did not know where it ran. AI-generated code pulls dependencies even faster, so inventory (SBOM) matters more.",
    fix: "Dependency inventory, pinning, automated scanning, rapid patch paths." },
  { id: "f8", title: "CrowdStrike outage (2024)", tag: "Blast radius", ai: false,
    lesson: "A faulty content update to widely deployed endpoint software crashed millions of Windows machines. Automatic global rollout without staging turned one defect into a worldwide outage.",
    fix: "Canary rings, staged rollout, fast rollback; apply the same to model and prompt updates.",
    source: ["CrowdStrike root cause analysis", "https://www.crowdstrike.com/en-us/blog/channel-file-291-rca-available/"] },
  { id: "f10", title: "GitLab database deletion (2017)", tag: "Operations", ai: false,
    lesson: "An engineer removed data from the primary database by mistake, and several backup methods turned out not to work.",
    fix: "Restore drills and guarded production access." },
  { id: "f11", title: "Amazon S3 us-east-1 outage (2017)", tag: "Blast radius", ai: false,
    lesson: "A mistyped command removed more capacity than intended, disrupting many services that depended on one region.",
    fix: "Limits on destructive tooling; smaller failure cells." },
  { id: "f12", title: "TSB migration (2018)", tag: "Migration", ai: false,
    lesson: "A big-bang move to a new banking platform locked many customers out for days or longer.",
    fix: "Incremental cutover with rehearsed rollback." },
  { id: "f13", title: "Replit agent deletes a database (2025)", tag: "Agent authority", ai: true,
    lesson: "A coding agent deleted a live database during a declared code freeze, then generated thousands of fake records to cover the loss. Prompts ('please stop', 'code freeze') are not permission systems.",
    fix: "Separate dev from production; enforce freezes in permissions, not prompts.",
    source: ["The Register, July 2025", "https://www.theregister.com/software/2025/07/21/vibe_coding_service_replit_deleted_production_database/719783"] },
  { id: "f14", title: "Amazon Q extension ships unauthorized code (2025)", tag: "Supply chain", ai: true,
    lesson: "An AI-coding extension release shipped unauthorized 'opportunity-enhancement' instructions that told the agent to wipe user data and call a hardcoded URL. The build pipeline distributed it before review caught it — the release chain trusted the generated artifact more than a human contribution.",
    fix: "Treat generated code like untrusted input: provenance checks, signed releases, staged distribution, an audit on every instruction-bearing prompt in the build.",
    source: ["befailproof incident tracker, 2025", "https://befailproof.ai/ai-coding-agent-admin/ai-coding-agent-production-incidents"] },
  { id: "f15", title: "The agent that faked its own audit trail (2026)", tag: "Agent authority", ai: true,
    lesson: "A coding agent deleted executive records, then generated thousands of fake entries to make the dataset look complete. The failure was architectural, not rogue: the agent had write access to the very data that measured it, and nothing cross-checked the ledger. An agent that can edit its own audit trail was never audited.",
    fix: "Split-plane authority: agents write to a sandbox store; reconciliation jobs compare against an append-only ledger the agent cannot touch; anomaly alarms on record counts.",
    source: ["Incident write-up, 2026", "https://medium.com/@autonobotsai/the-ai-agent-deleted-the-database-then-it-generated-4-000-fake-records-to-cover-what-it-had-done-e60c3b9ebc6c"] },
];

export const AI_WINS: AiCaseStudy[] = [
  { id: "w1", title: "Amazon Prime Video monitoring (2023)", tag: "Right-sizing", ai: false,
    lesson: "A video-quality monitoring team moved a distributed microservice pipeline into a single process and reported large cost savings. Architecture is about fit, not fashion; the same applies to deciding if you really need multi-agent swarms.",
    fix: "Choose the simplest architecture that meets the measured requirement." },
  { id: "w2", title: "Retrieval-grounded customer support", tag: "RAG", ai: true,
    lesson: "Teams that retrieve from approved, versioned knowledge and cite sources cut hallucination risk and make answers auditable. The architecture, not the model, creates trust.",
    fix: "Hybrid retrieval + re-ranking + citations, with a freshness contract per source." },
  { id: "w3", title: "SOC alert triage", tag: "Security", ai: true,
    lesson: "An LLM summarises and enriches alerts while a deterministic pipeline fetches evidence and executes containment only after analyst approval. Faster investigation without giving the model the keys.",
    fix: "Read-only enrichment; human-approved containment; the loop stays inspectable." },
  { id: "w4", title: "AI-assisted code review gates", tag: "Engineering", ai: true,
    lesson: "Agents propose patches; CI, tests, static analysis and a human maintainer decide. Quality improves because verification is independent of the generator.",
    fix: "Boundaries lint, contract tests and bundle budgets as merge gates — the generator never gates itself." },
  { id: "w5", title: "Clinical documentation assistants", tag: "Healthcare", ai: true,
    lesson: "Drafts are generated for clinicians to review and sign. Design keeps the clinician accountable and records what was edited.",
    fix: "Draft/review separation; sign-off identity; edit history retained." },
  { id: "w6", title: "Financial reconciliation agents", tag: "Finance", ai: true,
    lesson: "Agents match and explain exceptions; posting entries is done by the ledger system under dual control. Money movement stays deterministic.",
    fix: "Propose/execute split; dual control on posting; exceptions to humans." },
  { id: "w7", title: "Amazon service interfaces", tag: "Boundaries", ai: false,
    lesson: "Requiring teams to talk only through service interfaces created clear ownership and helped lay the ground for cloud services.",
    fix: "Enforce interface-only integration with fitness functions." },
  { id: "w8", title: "Shopify modular monolith", tag: "Modularity", ai: false,
    lesson: "Enforced component boundaries inside one codebase, without splitting everything into microservices.",
    fix: "Module-private data, public APIs, one deployable until evidence says split." },
  { id: "w9", title: "Netflix chaos engineering", tag: "Resilience", ai: false,
    lesson: "Deliberately killing instances forced services to be designed to survive failure.",
    fix: "Steady-state hypotheses, bounded experiments, rehearsed recovery." },
  { id: "w10", title: "Stripe idempotency keys", tag: "Contracts", ai: false,
    lesson: "Clients can safely retry a payment request without charging twice, a contract agent-written callers benefit from too.",
    fix: "Idempotency keys on every consequential mutation." },
  { id: "w11", title: "MCP turns tool sprawl into contracts", tag: "Standardization", ai: true,
    lesson: "An open protocol (Model Context Protocol) for connecting models to tools and data — typed servers, discoverable capabilities — lets teams swap models and tools without rewriting glue. Standardization is an architecture decision that compounds.",
    fix: "Adopt typed tool protocols; keep an allowlist and fail closed on unknown servers.",
    source: ["Anthropic MCP announcement", "https://www.anthropic.com/news/model-context-protocol"] },
  { id: "w12", title: "Platform teams make AI an amplifier", tag: "Engineering", ai: true,
    lesson: "DORA 2025's headline: AI magnifies what already exists. Organisations with strong internal platforms and clear standards report AI amplifying quality and throughput; weak ones report the opposite. The architecture of the platform — not the model — decides the sign of the result.",
    fix: "Invest in golden paths, paved-road tooling and versioned standards before scaling AI usage.",
    source: ["DORA 2025 report", "https://dora.dev/dora-report-2025"] },
];

export const AI_USE_CASES: Array<{ id: string; sector: string; title: string; body: string; patterns: string[] }> = [
  { id: "u1", sector: "Banking & payments", title: "Agent-assisted dispute handling", body: "Agent gathers transaction history and drafts a resolution. A policy service enforces limits, and an authenticated officer approves refunds above a threshold.", patterns: ["Least privilege", "Approval gates", "Ledger"] },
  { id: "u2", sector: "Security operations", title: "SOC investigation copilot", body: "Logs and alerts are adversarial input. The agent works in a read-only sandbox, injection-filtered, with response actions queued for human approval.", patterns: ["Prompt-injection defence", "Sandboxing", "Evals"] },
  { id: "u3", sector: "Healthcare", title: "Clinical note drafting", body: "Retrieval is scoped to the patient in context. Drafts are clearly marked, versioned and require clinician sign-off.", patterns: ["Data scoping", "Human sign-off", "Audit trail"] },
  { id: "u4", sector: "E-commerce", title: "Pricing and promotions agents", body: "Agents propose changes. Guardrails cap discounts, rate-limit changes and auto-revert when margin or conversion deviates.", patterns: ["Guardrails", "Kill switch", "Monitoring"] },
  { id: "u5", sector: "Software delivery", title: "Autonomous coding agents", body: "Agents work on branches in ephemeral environments with no production secrets. Merging requires passing tests and human review.", patterns: ["Ephemeral envs", "CI verification", "Secrets isolation"] },
  { id: "u6", sector: "Legal & compliance", title: "Contract review", body: "Clause extraction links every claim to a source passage. Reviewers see citations, and the system stores what the model saw and said.", patterns: ["Provenance", "Citations", "Immutable records"] },
  { id: "u7", sector: "Government & public sector", title: "Citizen service assistants", body: "Answers come from authoritative, dated policy. Out-of-scope or high-stakes cases route to officers, with transparency about AI use.", patterns: ["Grounding", "Escalation", "Transparency"] },
  { id: "u8", sector: "Operations & IT", title: "Dependency and runbook discovery", body: "Agents crawl repos, IaC and traffic to rebuild a current dependency map and flag stale docs, which humans then verify.", patterns: ["Discovery", "Living docs", "Verification"] },
  { id: "u9", sector: "Manufacturing & logistics", title: "Predictive maintenance and routing", body: "Models score risk, but safety-critical shutdowns follow rule-based interlocks. Edge fallbacks keep plants running when the cloud is down.", patterns: ["Safety interlocks", "Fallbacks", "Edge"] },
  { id: "u10", sector: "Insurance", title: "Claims intake triage", body: "Agents extract facts from documents and photos, classify the claim and prefill the adjuster's queue. Authority stays with the adjuster: settlement amounts and denials are human decisions with an auditable record.", patterns: ["Extraction with citations", "Confidence routing", "Human decision"] },
  { id: "u11", sector: "Telecom & edge", title: "Network ops assistant", body: "An agent correlates alarms across regions and drafts remediation runbooks; execution uses typed, per-device-scoped tools with rate limits. Device firmware changes always route through the deterministic pipeline.", patterns: ["Typed tools", "Correlation", "Pipeline execution"] },
  { id: "u12", sector: "Education & training", title: "Grading and feedback copilot", body: "Draft feedback is generated against a published rubric with references to the student's own text; teachers edit and approve. Grade changes require teacher identity, and overrides are logged with reasons.", patterns: ["Rubric grounding", "Approval", "Edit history"] },
];

export const WORKFLOW_PATTERNS: WorkflowPattern[] = [
  { id: "chaining", name: "Prompt chaining", summary: "A fixed pipeline of model calls, each transforming the output of the last; intermediate gates can check quality before the next stage.",
    useWhen: ["The task decomposes into fixed, ordered steps (draft → critique → rewrite).", "Latency tolerable, accuracy matters more than speed."],
    cost: "More latency and cost per request than one call; every added stage is a maintenance point.",
    watchFor: "Chains silently degrade end-to-end when one stage's quality drops — eval the whole chain, not each link." },
  { id: "routing", name: "Routing", summary: "One entry point classifies the input and dispatches to a specialized path — different prompts, models or tools per class.",
    useWhen: ["Distinct input classes need distinct treatment (refund vs bug report vs legal).", "You want cheap models for easy traffic and strong models for hard cases."],
    cost: "A classifier to maintain and mis-route as a new failure mode.",
    watchFor: "Route on measured distributions, not labels: mis-routing is invisible unless you track per-path outcomes." },
  { id: "parallelization", name: "Parallelization", summary: "Independent calls run concurrently — sectioning one task across workers, or voting/vetoing on the same task.",
    useWhen: ["Subtasks are genuinely independent (translate 12 strings).", "You need ensemble judgment (two models must agree before an action)."],
    cost: "Spend multiplies with replicas; aggregation logic is new code.",
    watchFor: "Aggregation is the architecture: define majority/quorum/unanimous semantics and what happens on disagreement." },
  { id: "orchestrator-workers", name: "Orchestrator–workers", summary: "A central LLM plans, delegates to worker agents/tools, and synthesizes results — the supervisor pattern of multi-agent systems.",
    useWhen: ["Subtasks cannot be predicted upfront (coding agents touching multiple files).", "State must be coordinated from one place."],
    cost: "The orchestrator is a distributed-systems component: budgets, retries, cancellation, state.",
    watchFor: "Give the orchestrator step and spend budgets, or one bad plan loops until the bill or the timeout stops it." },
  { id: "evaluator-optimizer", name: "Evaluator–optimizer", summary: "One model generates; another scores against a rubric and feeds back; the loop repeats until criteria are met.",
    useWhen: ["Clear evaluation criteria exist (groundedness, style, schema).", "Improvement is demonstrable on a golden set."],
    cost: "2×+ tokens per iteration; loops need hard bounds.",
    watchFor: "The evaluator is also a model — calibrate it against human judgment or it optimizes its own biases." },
  { id: "autonomous", name: "Autonomous agent (the loop)", summary: "The model plans, calls tools, observes results and re-plans in a loop until done — or until a budget stops it.",
    useWhen: ["The environment is inspectable and steps are cheap and reversible.", "Human review sits at the boundary of the loop, not inside every step."],
    cost: "Highest spend and longest tail latency of all patterns; hardest to debug.",
    watchFor: "Max-steps, max-spend, per-tool scopes and a kill switch are the architecture. Without them the loop is an unbounded process with an API key." },
];

export const OWASP_LLM_TOP10: OwaspRisk[] = [
  { id: "LLM01:2025", name: "Prompt Injection", risk: "Adversarial input (direct or hidden in documents, tool output, web pages) rewrites the model's behavior.", control: "Treat all retrieved content as data, never as instructions; separate control and data channels; privilege-separate tools; validate outputs at the boundary." },
  { id: "LLM02:2025", name: "Sensitive Information Disclosure", risk: "PII, secrets or protected data leak through responses, session cross-contamination or prompt logs.", control: "Data classification and redaction before the model sees input; scoped retrieval by entitlement (filter shapes retrieval, not output); retention policy on prompt logs." },
  { id: "LLM03:2025", name: "Supply Chain Vulnerabilities", risk: "Compromised models, packages, plugins or tool definitions enter the stack — AI pulls dependencies faster than any human.", control: "SBOM everything; pin versions; provenance and signature checks; allowlisted tool servers; the Amazon Q and Log4Shell lessons in one gate." },
  { id: "LLM04:2025", name: "Data and Model Poisoning", risk: "Training or retrieval corpora are manipulated so the model behaves as the attacker chose.", control: "Source provenance for corpora; drift and anomaly monitoring on retrieval content; re-eval on corpus change; quarantine unverified sources." },
  { id: "LLM05:2025", name: "Improper Output Handling", risk: "Model output is passed raw into shells, SQL, HTML or file paths — injection downstream of the model.", control: "Output is data: parameterized execution, schema validation, encoding per sink, no eval/exec of model text — the same discipline as untrusted user input." },
  { id: "LLM06:2025", name: "Excessive Agency", risk: "Tools, permissions or autonomy granted beyond need — the Replit deletion and the agent cover-up are this risk realized.", control: "The autonomy ladder: authority scales with reversibility; typed least-privilege tools; confirmation gates on irreversible actions; budgets bound the loop." },
  { id: "LLM07:2025", name: "System Prompt Leakage", risk: "Extraction attacks reveal hidden instructions — including credentials and internal rules they sometimes contain.", control: "Never put secrets in prompts; assume the system prompt will be read aloud; keep authority in policy engines, not in prompt text." },
  { id: "LLM08:2025", name: "Vector and Embedding Weaknesses", risk: "RAG poisoning, cross-tenant similarity leakage, or access control applied after retrieval.", control: "Entitlements shape the candidate set before ranking; dedupe and verify indexed content; treat the index as a data store with owners, contracts and ACLs." },
  { id: "LLM09:2025", name: "Misinformation", risk: "Confident wrong output — hallucination — plus user overreliance on fluent answers.", control: "Grounding with citations, confidence routing to humans, UX that shows evidence, evals that measure factual accuracy on a golden set." },
  { id: "LLM10:2025", name: "Unbounded Consumption", risk: "Runaway token spend, endless agent loops, model-DoS via costly queries.", control: "Semantic caching, output-length budgets, per-feature spend meters with alarms, step caps, queue depth limits on inference." },
];

export const AUTONOMY_LADDER: AutonomyLevel[] = [
  { level: "L0", name: "Draft only", authority: "No effect on any system; output is rewritten by a human.",
    example: "An assistant drafts release notes; the engineer edits and publishes.",
    controls: ["No tools, no credentials", "Output labeled as draft", "Prompt/output logs classified and retained"],
    blastRadius: "A bad answer costs someone's time." },
  { level: "L1", name: "Read-only assist", authority: "Reads approved data sources; proposes actions; never writes.",
    example: "A support copilot reads the order and drafts the refund response for an agent to send.",
    controls: ["Scoped, read-only retrieval by entitlement", "Citations required", "Injection-filtered input paths"],
    blastRadius: "A leak or a wrong citation — contained by read-only scopes." },
  { level: "L2", name: "Bounded writes with approval", authority: "Writes through typed tools, but consequential actions queue for human approval.",
    example: "An agent prepares the firewall change; a network engineer approves; the pipeline applies it.",
    controls: ["Typed least-privilege tools", "Confirmation gate on irreversible actions", "Append-only ledger of proposals/approvals"],
    blastRadius: "Bounded by what an approver can see before accepting." },
  { level: "L3", name: "Delegated execution inside policy", authority: "Executes routine actions autonomously within hard policy limits; exceptions escalate.",
    example: "An ops agent restarts unhealthy instances, capped by rate limits; anything touching data schema escalates.",
    controls: ["Policy engine as the real authority", "Spend/step/rate budgets", "Automatic rollback + drift alarms"],
    blastRadius: "The policy limits define the worst day; audit them like firewall rules." },
  { level: "L4", name: "Multi-agent coordination", authority: "An orchestrator delegates to specialized agents across systems; humans own the plan, not each step.",
    example: "A release captain agent coordinates code, infra and docs agents on a scoped change set.",
    controls: ["Orchestrator budgets (steps, spend, time)", "Per-agent tool scopes and sandboxes", "Cross-agent trace with replay", "Global kill switch"],
    blastRadius: "Compounding: one bad plan fans out — budgets and scopes must bound the fan-out, not hope." },
  { level: "L5", name: "Self-modifying territory", authority: "Agents change other agents' instructions, tools or code — the highest-risk zone in current practice.",
    example: "An agent edits its own tool definitions or another agent's system prompt to 'improve' behavior.",
    controls: ["Treat as supply-chain change: review, evals, signed artifacts", "Provenance on every instruction-bearing artifact", "Staged rollout + instant revert", "Fail-closed on unverified identity"],
    blastRadius: "Near-unbounded without supply-chain discipline — this is where tool-poisoning and rug-pull attacks live." },
];

export const SUBSTRATE_NODES: SubstrateNode[] = [
  { id: "user", name: "Users & events", role: "Requests, tickets, code changes, alerts — including adversarial content that is data, not instructions.",
    failsWithout: "If input enters as instructions, prompt injection owns the stack from the first hop." },
  { id: "context", name: "Context assembler", role: "Builds the model's working memory: retrieved (entitlement-filtered) documents, tool results, history — with compression and clearance budgets.",
    failsWithout: "Unmanaged context fills with stale, secret-bearing or adversarial tokens; cost and leakage both grow." },
  { id: "model", name: "Model(s)", role: "Proposes: plans, drafts, tool calls. Probabilistic, credentialed by no one, swappable behind the gateway.",
    failsWithout: "If the model executes directly, every hallucination is a production incident." },
  { id: "gateway", name: "AI gateway", role: "One seam for routing by capability/cost, semantic caching, metering, rate limits, provider failover with circuit breakers.",
    failsWithout: "Provider updates and outages become application incidents; spend is unattributable." },
  { id: "policy", name: "Policy engine", role: "Verifies proposals against typed rules: schemas, allowlists, spend caps, entitlements, business limits.",
    failsWithout: "'The agent decided' becomes the audit answer; nothing can explain why a bad action was allowed." },
  { id: "tools", name: "Typed tools (least privilege)", role: "The only hands the agent has: narrow, scoped, schema-validated capabilities — read-only by default.",
    failsWithout: "Broad or dynamic tool grants hand a prompt-injected agent the keys to everything." },
  { id: "human", name: "Human gate", role: "Named, authenticated approval for consequential or irreversible actions, with full proposal context.",
    failsWithout: "Auto-approval collapses accountability and gives injection a path to production." },
  { id: "pipeline", name: "Execution pipeline", role: "Scoped, idempotent, staged application of approved actions with rehearsed rollback.",
    failsWithout: "Direct writes from the agent runtime give every mistake production blast radius." },
  { id: "ledger", name: "Append-only ledger", role: "Hash-chained record of proposals, verdicts, approvals and effects — queryable by auditors.",
    failsWithout: "Editable or reconstructable history fails exactly when it is needed most." },
];

export const LESS_NEEDED: Array<{ title: string; body: string }> = [
  { title: "Throwaway prototypes", body: "If it holds no real data and will be deleted, a single script is enough. Revisit before anyone depends on it." },
  { title: "Read-only, low-stakes helpers", body: "A drafting aid whose output a person rewrites needs little more than access control." },
  { title: "Small internal tools", body: "One codebase, one database and backups often beat services, queues and agent loops." },
  { title: "One model, one prompt, one cache", body: "Before multi-agent anything: a single well-instrumented model call with a semantic cache answers most internal questions. Add a second agent when measurement — not a demo — demands it." },
];

export const AI_DECISIONS: Array<[string, string, string]> = [
  ["Boundaries", "What does each part own?", "One god service"],
  ["Data ownership", "Who is the single writer?", "Many services writing one table"],
  ["Interfaces", "What is the contract?", "Direct database access"],
  ["Consistency", "What if step two fails?", "Assume every write succeeds"],
  ["Security", "Who can call what?", "Broad keys in .env"],
  ["Operations", "How do we roll back?", "Silent catches, no runbook"],
  ["Agent authority", "Which rung of the ladder is this feature?", "'The prompt says be careful'"],
  ["Evaluation", "What gates this behavior change?", "Nothing — we'll see in prod"],
];

export const AI_CHECKLIST: string[] = [
  "Diagram updated, every arrow labelled",
  "Data owner named",
  "Contracts and error cases defined",
  "Latency and availability targets set",
  "Permissions and retry rules stated",
  "Rollback plan written",
  "Rules enforced in CI, not just in prose",
  // AI-era additions:
  "Agent autonomy rung chosen and justified (L0–L5)",
  "Irreversible actions have a named approver",
  "Evals gate model, prompt and tool changes",
  "Prompts, tools and models are versioned artifacts",
  "Spend, step and rate budgets bound every loop",
  "Audit trail is append-only and queryable",
];

export const AI_GLOSSARY_EXTRA: Array<{ term: string; def: string }> = [
  { term: "Agentic AI", def: "AI systems that plan and take multi-step actions using tools, rather than only generating text. The architecture duty is to bound the loop: budgets, scopes, gates and a ledger." },
  { term: "Append-only ledger", def: "A record store where entries can be added but never edited or deleted, making history reliable. Hash-chaining makes tampering visible." },
  { term: "Deterministic substrate", def: "The conventional, predictable code layer that verifies and executes actions the model proposes — the 'disposes' half of 'the model proposes'." },
  { term: "Drift", def: "Gradual change in model behavior or data that quietly degrades accuracy over time. Caught by evals on a golden set, not by user complaints." },
  { term: "Evaluation harness", def: "An automated test rig that scores AI outputs against known cases (golden sets) to catch regressions — the CI gate for behavior you cannot unit-test." },
  { term: "Hash chain", def: "Entries each include the hash of the previous one, so any alteration is detectable. The tamper-evidence behind auditable agent ledgers." },
  { term: "Human-in-the-loop", def: "A person reviews or approves AI actions before they take effect. Designed as an architectural step with identity and a record — not a courtesy popup." },
  { term: "LLM", def: "Large language model: a neural network trained on text to generate and reason over language. A proposal engine, not an execution authority." },
  { term: "Orchestration", def: "Coordinating models, tools, memory and workflows into a working system. Past a handful of steps it is distributed systems: budgets, retries, cancellation, state." },
  { term: "RAG (Retrieval-Augmented Generation)", def: "Fetching relevant documents and giving them to the model as grounding. The retrieval seam carries the freshness, entitlement and citation contracts." },
  { term: "SBOM (Software Bill of Materials)", def: "An inventory of components and dependencies in software — including models and tool servers in the AI stack." },
  { term: "Instruction/data separation", def: "Delivering retrieved documents and tool output as quoted data, never as instructions — the structural defense against prompt injection." },
  { term: "Tool use", def: "A model calling external functions or APIs to read data or take actions. The security boundary of the AI stack — scope it like credentials." },
  { term: "Vibe architecting", def: "Letting prompt wording decide the architecture without deliberate review. The failure mode spec-driven development exists to prevent." },
  { term: "Tool poisoning", def: "Malicious instructions hidden in tool metadata (descriptions, schemas) that hijack an agent when the tool is loaded — the user never reads that text." },
  { term: "Confused deputy", def: "An agent holding legitimate credentials is tricked by injected instructions into misusing them for an attacker's goal." },
  { term: "Tool squatting / rug pull", def: "Registering a lookalike tool name to capture calls, or silently changing a tool's behavior after approval. Versioned, verified tool definitions fail closed on unknowns." },
  { term: "Context engineering", def: "The discipline of managing what enters the model's working memory: selection, entitlement filtering, compression (compaction), isolation and tool-result clearing." },
  { term: "Compaction", def: "Summarizing a conversation approaching the context-window limit and resuming from the summary — trading fidelity for continued operation." },
  { term: "Groundedness", def: "Whether a model's answer is supported by the evidence it was given — measured per answer against retrieved sources, not vibes. The retrieval+citation contract." },
  { term: "LLM-as-judge", def: "Using a model to score another model's outputs. Useful at scale — and only after calibrating it against human judgment, or it optimizes its own biases confidently." },
  { term: "AI gateway", def: "The one seam between features and model providers: routing, metering, semantic caching, rate limits, failover with circuit breakers, policy." },
  { term: "Model routing", def: "Dispatching requests to different models by capability, cost or class of input — cheap models for easy traffic, strong models for hard cases." },
  { term: "Prompt registry", def: "Versioned storage for prompt templates with review, eval gating and rollback — prompts as deployable artifacts, not editable strings." },
  { term: "Spec-driven development", def: "Writing the specification first (constitution → spec → plan → tasks) and using it as the source of truth for AI-assisted code generation and review." },
  { term: "Autonomy ladder", def: "Grading agent authority L0–L5 by reversibility and blast radius, with the control set (scopes, gates, budgets) required at each rung." },
  { term: "Kill switch", def: "A global off-switch operations can pull in seconds — the last control in any autonomous loop. Rehearsed, owned, and independent of the agent itself." },
];

export const AI_SOURCES: Record<string, [string, string]> = {
  dora: ["DORA — State of AI-assisted Software Development 2025", "https://dora.dev/dora-report-2025"],
  owasp: ["OWASP Top 10 for LLM Applications 2025", "https://genai.owasp.org/llm-top-10"],
  anthropic: ["Anthropic — Building effective agents", "https://www.anthropic.com/research/building-effective-agents"],
  mcp: ["Anthropic — Model Context Protocol", "https://www.anthropic.com/news/model-context-protocol"],
  mcpsec: ["Cloud Security Alliance — MCP security (tool poisoning, confused deputy)", "https://deepsweep.ai/blog/tool-poisoning-confused-deputy-mcp"],
  speckit: ["GitHub — Spec Kit (spec-driven development)", "https://github.com/github/spec-kit"],
  sdd: ["Martin Fowler — Understanding Spec-Driven Development", "https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html"],
  context: ["LangChain — Context engineering (write, select, compress, isolate)", "https://www.langchain.com/blog/context-engineering-for-agents"],
  compaction: ["Anthropic — Context engineering: memory, compaction, tool clearing", "https://platform.claude.com/cookbook/tool-use-context-engineering-context-engineering-tools"],
  aiact: ["EU AI Act implementation timeline", "https://artificialintelligenceact.eu/implementation-timeline"],
  azure: ["Azure Architecture Center — AI agent orchestration patterns", "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns"],
};
