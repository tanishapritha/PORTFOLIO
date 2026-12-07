export interface Project {
    id: string;
    title: string;
    type: string;
    image: string;
    tech: string[];
    desc: string;
    story: {
        problem: string;
        solution: string;
        architecture: string[];
        technicalDeepDive: string;
        impact: string;
    };
    trendingKeywords: string[];
    links: {
        github: string;
        live: string;
    };
    hasImage: boolean;
    status?: "implemented" | "prototype" | "in-progress";
    statusNote?: string;
    evidence?: string[];
    limitations?: string[];
}

export const projects: Project[] = [
    {
        id: "p2p-agent",
        title: "P2P Agent",
        type: "AI Engineering / Financial Operations",
        image: "/projects/p2p-agent/p2p-agent.svg",
        tech: [
            "Python",
            "FastAPI",
            "LangGraph",
            "PostgreSQL",
            "SQLAlchemy",
            "PyMuPDF",
            "Tesseract",
            "OpenRouter",
            "Langfuse",
            "OpenTelemetry",
            "Streamlit"
        ],
        desc: "A purchase-order-backed invoice exception workflow that separates document interpretation from deterministic financial matching and human review.",
        story: {
            problem: "Accounts-payable teams need to reconcile supplier invoices against purchase orders and goods receipts. The difficult cases are not simple data-entry tasks: invoice fields may be incomplete or extracted incorrectly, supplier records can be inconsistent, and a plausible-looking invoice must not bypass financial controls. An LLM should help interpret documents and gather evidence, but it should not decide whether money is paid.",
            solution: "Built a modular FastAPI application with PostgreSQL-backed invoice, vendor, purchase-order and goods-receipt records. A PDF extraction module supports text extraction and optional OCR, while the current upload flow does not automatically invoke extraction; extracted fields are persisted through an explicit confirmation step. The workflow resolves supporting records through controlled tools, runs deterministic three-way matching with Decimal arithmetic, and persists an exception recommendation for human review. The system does not authorize or execute payments.",
            architecture: [
                "Document extraction module: PyMuPDF text extraction and optional Tesseract OCR fallback are available; upload-to-extraction automation is not yet complete, so extraction and field confirmation remain explicit steps.",
                "Relational source of truth: PostgreSQL models invoices, vendors, purchase orders, goods receipts, agent runs, events and reviewer actions.",
                "Workflow orchestration: LangGraph coordinates extraction, record retrieval, matching and recommendation steps while recording run state and events.",
                "Deterministic matching: Python matching logic compares invoice, PO and GRN quantities and amounts using Decimal arithmetic and explicit tolerances.",
                "Controlled investigation tools: The workflow retrieves vendor, PO, GRN, policy and supporting-evidence records through narrowly scoped application tools.",
                "Human review boundary: Recommendations are persisted as pending review; reviewer acknowledgement or dispute is recorded separately from payment execution.",
                "Evaluation and observability: A JSONL matching dataset and offline evaluator support repeatable checks; Langfuse and OpenTelemetry integrations are present but require provider-backed verification."
            ],
            technicalDeepDive: "## Keep probabilistic extraction away from financial decisions\n\nThe LLM-facing part of the workflow is allowed to interpret document content and help locate supporting records. It is not the authority for arithmetic or payment approval. Extracted values are converted into typed application data, then checked by deterministic Python logic.\n\n## Three-way matching with decimal arithmetic\n\nThe matching layer compares invoice line items with purchase-order and goods-receipt data. Monetary values use Python's `Decimal` type rather than binary floating point. This makes rounding behavior explicit and keeps the decision rules testable without an LLM in the loop.\n\n## Persist decisions as reviewable workflow state\n\nThe API persists agent-run state and events so a reviewer can inspect the recommendation and its supporting evidence. The current workflow ends at human review. It does not call a payment API or claim autonomous payment authorization.\n\n## Testing and current boundaries\n\nThe repository includes focused tests for matching, evaluation, LLM fallback and telemetry, plus a versioned JSONL matching fixture. The project documentation also identifies remaining work: authentication, fuller master-data workflows, durable checkpoint/resume, provider-backed investigation calls, complete telemetry verification and production deployment controls. Treat those as explicit follow-up work rather than completed capabilities.",
            impact: "Demonstrates a safety-conscious financial workflow: document extraction is separated from deterministic reconciliation, supporting records are retrieved through controlled tools, and recommendations stop at a human approval boundary."
        },
        trendingKeywords: [
            "Financial-Workflows",
            "Deterministic-Evaluation",
            "Human-in-the-Loop",
            "LangGraph"
        ],
        links: {
            github: "https://github.com/tanishapritha/p2p-agent",
            live: "#"
        },
        hasImage: true,
        status: "prototype",
        statusNote: "Working engineering prototype. The repository documents core workflow and evaluation components, while also listing authentication, durable resume, provider-backed investigation and production controls as outstanding.",
        evidence: [
            "FastAPI application, PostgreSQL models and Alembic migrations are present.",
            "Deterministic matching and offline evaluation modules have dedicated test files and a versioned JSONL fixture.",
            "The workflow persists agent-run state/events and exposes reviewer acknowledgement and dispute operations."
        ],
        limitations: [
            "No payment authorization or execution.",
            "Authentication and production deployment controls are not complete.",
            "Upload extraction is not automatically triggered; the current confirm endpoint persists extracted fields after vendor selection. Provider-backed traces and end-to-end deployment require verification."
        ]
    },
    {
        id: "finance-eval",
        title: "Finance Eval",
        type: "AI Evaluation / Financial Systems",
        image: "/projects/finance-eval/finance-eval.svg",
        tech: [
            "Python",
            "Pydantic",
            "pytest",
            "JSONL",
            "Deterministic Ledger",
            "CLI",
            "GitHub Actions"
        ],
        desc: "A deterministic evaluation harness for financial agents that checks proposed accounting actions against ledger rules and expected closing balances.",
        story: {
            problem: "An AI agent can produce a plausible accounting explanation while proposing an incorrect journal entry. Asking the same model to grade its own answer does not provide an independent correctness check. Financial-agent evaluation needs explicit expected outcomes, a ledger with enforceable invariants and inspectable per-case results.",
            solution: "Built a Python evaluation harness that separates an agent's proposed journal actions from a deterministic ledger verifier. Each case provides agent-visible facts, a chart of accounts, opening balances and private expected effects. The evaluator checks action-level correctness and replays accepted entries to compare closing balances. The initial benchmark slice contains nine synthetic month-end adjustment cases.",
            architecture: [
                "Fixture dataset: Versioned JSONL cases describe the task facts, chart of accounts, opening balances and expected accounting effects.",
                "Agent boundary: Agents receive the public task view and return a typed proposal; gold annotations remain separate from the normal agent input.",
                "Schema validation: Pydantic models validate datasets, proposals, journal entries and evaluation results.",
                "Deterministic ledger: Integer minor units avoid floating-point money arithmetic; account membership, duplicate entry IDs and debit/credit equality are checked before posting.",
                "Independent evaluator: The evaluator compares proposed accounting effects with expected effects and compares replayed closing balances with expected balances.",
                "CLI and reports: Runs produce per-case JSONL results and aggregate reports suitable for inspection and CI.",
                "Regression tests: pytest covers ledger invariants, dataset/evaluator behavior and CLI execution; GitHub Actions runs the repository checks."
            ],
            technicalDeepDive: "## The model proposes; the ledger verifies\n\nThe harness deliberately separates proposal generation from correctness evaluation. An agent returns structured journal-entry proposals. The evaluator does not ask the agent whether those entries are correct; it validates them against explicit rules and expected outcomes.\n\n## Integer minor units and ledger invariants\n\nAmounts are represented as integer minor units rather than binary floating-point values. Before an entry can affect balances, the ledger checks that accounts exist, entry identifiers are not duplicated and debits equal credits. Rejected entries contribute errors but do not mutate ledger balances.\n\n## Two independent correctness checks\n\nThe evaluator compares the proposed accounting effects with expected action effects, then replays accepted entries and compares the resulting closing balances with the expected balances. This catches cases where an action looks plausible but produces the wrong ledger state.\n\n## Honest benchmark boundaries\n\nThe initial dataset contains nine synthetic cases focused on a narrow month-end adjustment slice. The reference agent is an oracle-backed fixture used to validate the harness itself, not a meaningful model benchmark. The repository explicitly describes the project as an early prototype and does not claim production accounting competence, comprehensive GAAP/IFRS coverage or independent accounting review.",
            impact: "Provides a reproducible foundation for testing financial-agent behavior without self-grading, with deterministic ledger checks, per-case artifacts and regression tests."
        },
        trendingKeywords: [
            "AI-Evaluation",
            "Financial-Agents",
            "Deterministic-Verification",
            "Regression-Testing"
        ],
        links: {
            github: "https://github.com/tanishapritha/finance-eval",
            live: "#"
        },
        hasImage: true,
        status: "prototype",
        statusNote: "Early research and engineering prototype. The included dataset is small and synthetic, and is intended to validate the evaluator mechanics rather than establish real-world accounting performance.",
        evidence: [
            "Nine synthetic month-end adjustment fixtures are included in the versioned JSONL dataset.",
            "Deterministic ledger replay and independent action/balance comparisons are implemented.",
            "pytest test modules and a GitHub Actions CI workflow are present."
        ],
        limitations: [
            "Synthetic dataset is small and narrow in scope.",
            "The reference agent is an oracle-backed test fixture, not a model benchmark result.",
            "No independent accounting review or comprehensive GAAP/IFRS coverage is claimed."
        ]
    },
    {
        id: "real-estate-agent",
        title: "RealEstate AI Sales OS",
        type: "AI Workflow Platform / PropTech",
        image: "/projects/real-estate-agent/real-estate-agent.png",
        tech: ["LangGraph", "FastAPI", "LiteLLM", "MCP", "PostgreSQL", "Redis Streams", "Celery", "Pydantic v2", "NeMo Guardrails", "DeepEval", "OpenTelemetry", "Streamlit"],
        desc: "Stateful multi-agent workflow engine that orchestrates the real estate sales lifecycle through a directed graph with checkpoint-based persistence, MCP tool abstraction, and human-in-the-loop interrupts.",
        story: {
            problem: "The core engineering challenge is orchestrating multiple LLM agents across a non-linear workflow with durable state. A lead doesn't move linearly from qualification to close—customers circle back, escalate mid-conversation, or go silent and return days later. This requires a state machine that survives process restarts, supports human interrupts at arbitrary points, and calls external systems (CRM, calendar, property search) through a protocol that decouples agent logic from integration code. Sequential LLM chains break here because they can't branch, pause, or resume. A simple queue-based pipeline breaks because routing decisions depend on accumulated conversation context, not just the last message.",
            solution: "Designed a LangGraph directed graph where each node is a typed state transition backed by a PostgreSQL checkpoint. Three agents (qualification, recommendation, engagement) are registered as graph nodes; the supervisor is implemented as conditional edges using pure state predicates—no LLM call on the deterministic path. Agents access external systems exclusively through the Model Context Protocol (MCP), which provides a JSON-RPC tool interface that decouples agent prompts from integration implementations. The graph interrupts before side-effecting operations (CRM writes, calendar bookings) when confidence is below threshold, parking the workflow until a human acts. Redis Streams + Celery handle async fan-out for notifications and background processing. LiteLLM provides a unified gateway across GPT, Claude, and Gemini with automatic fallback.",
            architecture: [
                "State Machine (LangGraph): Directed graph with typed state (Pydantic v2 models). Nodes: qualification, recommendation, customer_reply, decision_router, engagement. Edges are conditional on WorkflowState fields—no LLM call needed for deterministic transitions.",
                "Checkpoint Persistence (PostgreSQL): Every node writes a checkpoint via LangGraph's built-in SqliteSaver/PostgresSaver. Enables pause/resume across process restarts, human review cycles, and partial failure recovery. Checkpoints are append-only—full audit trail of every state transition.",
                "Tool Abstraction (MCP): Agents call tools through a typed MCP client registry. 2 MCP servers expose 16 tools total. CRM server: create_lead, update_stage, fetch_customer, add_note, book_visit, cancel_visit, available_slots, send_message, send_reminder, conversation_history. Property server: search_properties, property_details, availability, faq_lookup, builder_policies, payment_plans.",
                "LLM Gateway (LiteLLM): Unified interface across OpenAI, Anthropic, Google. Handles retries with exponential backoff, model fallback chains (GPT-4 → Claude → Gemini), token budget enforcement, and structured output parsing via Pydantic response models.",
                "Human-in-the-Loop: Graph interrupt mechanism triggers before CRM mutations when qualification_confidence < 0.7 or customer requests human. Workflow parks at checkpoint, emits event to Redis Stream, resumes from exact state after human action.",
                "Async Pipeline (Redis Streams + Celery): Decouples workflow execution from side effects. Celery workers consume from Redis Streams for email/SMS dispatch, webhook delivery, and analytics aggregation. Structlog + OpenTelemetry trace every agent execution, tool invocation, and state transition."
            ],
            technicalDeepDive: `
## State Machine Design: Why LangGraph Over Chains or Queues

**The problem with LLM chains:** A chain is a linear pipeline—A → B → C. Real workflows branch. After recommendation, a customer might ask a clarifying question (back to recommendation), accept (forward to engagement), escalate (interrupt for human), or go silent (park for follow-up). Chains can't represent this without brittle if/else wrappers that grow combinatorially.

**The problem with queue-based pipelines:** A queue decouples producers and consumers, but routing decisions in this system depend on accumulated state—the full conversation history, qualification score, and previous recommendations. A stateless consumer pulling from a queue doesn't have this context without re-fetching it every time, which adds latency and creates race conditions on concurrent updates.

**LangGraph's fit:** Each node receives the full typed WorkflowState, makes a single decision, mutates state, and returns it. Conditional edges inspect state fields (not LLM output) to route. The graph is a finite state machine with durable checkpoints—exactly what this domain requires.

## Agent Topology: Why 3, Not 6

Started with 6 agents mirroring business functions: lead intake, qualification, inventory search, recommendation, follow-up, CRM sync. In practice, inventory + recommendation always executed back-to-back on identical input (the customer's requirements). Two sequential LLM calls with the same context is wasted latency and tokens—merged into one Recommendation agent that searches, ranks, and explains in a single prompt chain.

Follow-up and CRM were a false separation. "Send a follow-up email" and "update CRM stage to follow-up" are the same business decision with two side effects, not two independent decisions. Merged into Engagement agent that receives a decision enum (FOLLOW_UP | APPOINTMENT | ESCALATE | LOST) and executes all associated side effects transactionally.

The Supervisor was the most impactful change. Original design: every routing decision goes through an LLM call. In practice, 90%+ of transitions are deterministic—if qualification_score exists, go to recommendation; if customer_reply is empty, wait; if decision is ESCALATE, interrupt. Replaced with conditional edge predicates. LLM call only fires for genuinely ambiguous cases: "is this customer reply on-topic or should it go to human review?"

**Cost impact:** ~40% reduction in LLM calls per workflow execution. **Latency impact:** Eliminated 3 unnecessary LLM round-trips on the critical path.

## MCP Tool Protocol: Interface Segregation for AI Agents

Agents don't import CRM client libraries or know about database schemas. They call tools through the Model Context Protocol—a JSON-RPC interface where each tool has a typed schema (name, description, input parameters, output type). The MCP client registry resolves tool names to server endpoints at runtime.

**Why this matters for swapability:** The CRM server currently uses an in-memory store with PostgreSQL persistence. Replacing it with a Salesforce or HubSpot integration means implementing the same 10 tool signatures against a different backend. Zero agent code changes. Zero prompt changes. The agent's tool-calling behavior is defined by the schema, not the implementation.

**Why 2 servers, not 5:** Original design had CRM, Calendar, Messaging, Inventory, Knowledge as separate servers. CRM + Calendar + Messaging are one domain (managing the lead relationship)—splitting them created cross-server coordination problems for operations like "book a visit AND send a confirmation AND update CRM stage." Property + Knowledge are one domain (answering questions about properties)—a recommendation almost always needs both search results and FAQ context. Consolidating reduced inter-server calls from 3-4 per workflow step to 1.

## Checkpoint Architecture: Durable State Without Event Sourcing

Considered event sourcing (store every event, rebuild state by replay). Rejected because:
1. Replay latency grows with conversation length—a 20-message conversation means 20+ events to replay on resume
2. Event schema evolution is painful when agent outputs change frequently during development
3. The system needs current state for routing decisions, not historical projections

Instead: snapshot-based checkpoints. After each node, the full WorkflowState (typed Pydantic model) is serialized to PostgreSQL. Resume = load latest checkpoint + continue from that node. Checkpoints are append-only, so history is preserved without replay.

**Failure recovery:** If a node fails mid-execution (LLM timeout, tool error), the graph retries from the last committed checkpoint. The failed node re-executes with the same input state. Idempotency is enforced at the tool level—MCP servers use idempotency keys for mutations (create_lead, book_visit, send_message).

## LLM Reliability Engineering

**Structured outputs:** Every agent returns a Pydantic model, not free text. LiteLLM's response_model parameter enforces JSON schema compliance. If the LLM returns malformed output, the gateway retries with a "your output didn't match the schema" correction prompt (max 2 retries) before falling back to the next model in the chain.

**Model fallback:** LiteLLM gateway configured with ordered fallback: GPT-4o → Claude Sonnet → Gemini Pro. If the primary model hits rate limits or returns 5xx, the request transparently routes to the next available model. Token budgets are enforced per-agent to prevent runaway costs.

**Guardrails (NeMo):** Input rails reject prompt injection attempts and off-topic inputs before they reach the agent. Output rails validate that responses don't contain PII, don't make commitments the system can't fulfill (e.g., price guarantees), and stay within the agent's domain scope.

## Evaluation Pipeline (DeepEval)

Three automated metrics run on every workflow execution:
- **Faithfulness:** Does the agent's response to the customer match the source data from the property server? Catches hallucinated property details, fabricated prices, or made-up availability.
- **Tool Correctness:** Did the agent call the right MCP tool with valid arguments? Catches tool misuse—e.g., calling search_properties with a budget filter when the customer asked about location.
- **Routing Accuracy:** Did the supervisor's conditional edges route to the correct next node? Validated against a labeled dataset of customer replies and expected routing decisions.

Results are exposed in the Streamlit dashboard's Insights tab and linked to LangSmith traces for per-step debugging. No attempt to rebuild LangSmith's trace UI inline—just the aggregate metrics and a deep link.

## Observability Stack

**Structured logging (Structlog):** Every log line is a JSON object with correlation IDs (workflow_id, agent_name, tool_name). Log levels are semantic: agent_decision, tool_invocation, checkpoint_written, human_interrupt.

**Distributed tracing (OpenTelemetry):** Each workflow execution is a trace. Each agent call is a span. Each tool invocation is a child span. Trace context propagates through Redis Streams to Celery workers, so async side effects are correlated with the originating workflow.

**LangSmith integration:** LLM calls are traced with prompt/completion pairs, token counts, latency, and model used. Enables prompt debugging and cost attribution per agent.
`,
            impact: "A production-grade multi-agent system demonstrating stateful workflow orchestration with checkpoint persistence, MCP tool abstraction for integration decoupling, LLM reliability engineering (structured outputs, model fallback, guardrails), and automated evaluation—reducing per-workflow LLM calls by 40% through agent consolidation and deterministic routing."
        },
        trendingKeywords: ["LangGraph", "MCP-Protocol", "AI-Agents"],
        links: {
            github: "https://github.com/tanishapritha/real-estate-agent",
            live: "#"
        },
        hasImage: true
    },
    {
        id: "threadbase",
        title: "ThreadBase",
        type: "AI Engineering / Content Infrastructure",
        image: "/projects/threadbase/threadbase.png",
        tech: ["FastAPI", "PostgreSQL", "Redis", "Supabase", "Clerk"],
        desc: "LLM-powered content scheduling platform with async job orchestration, idempotent scheduling, and full audit trail observability.",
        story: {
            problem: "Content teams struggle to maintain consistent social media presence across platforms. Manual scheduling is error-prone, lacks intelligent content generation, and offers no visibility into job lifecycle—leading to missed posts, duplicate work, and wasted engineering time.",
            solution: "Built an LLM-powered content engine that generates and schedules social posts from user ideas and media. Exposed a REST API (draft, schedule, publish) with Clerk authentication and JWT-protected endpoints. Designed a Redis-backed job queue with FastAPI BackgroundTasks and Redis pub/sub for async scheduling—idempotency keys prevent duplicate jobs and TTL-based cache invalidation reduces redundant LLM calls by 60%.",
            architecture: [
                "REST API: FastAPI endpoints for draft, schedule, publish with Clerk auth and JWT-protected access.",
                "Job Queue: Redis-backed async queue with FastAPI BackgroundTasks and Redis pub/sub for reliable scheduling.",
                "Idempotency Layer: Idempotency keys prevent duplicate job submissions; TTL-based cache reduces redundant LLM calls.",
                "Audit Trail: Full job lifecycle tracking (enqueued, executing, delivered, failed) in PostgreSQL for complete observability.",
                "Media Storage: Supabase handles file storage with signed URL access for secure media delivery."
            ],
            technicalDeepDive: `
## The Async Scheduling Challenge

Content scheduling demands reliability. If a job is submitted twice, or if the LLM generates duplicate content, the platform loses trust.

![ThreadBase Overview](/projects/threadbase/threadbase.png)

**Fix: Idempotency Keys**
\`\`\`python
async def schedule_post(user_id: str, content: dict, idempotency_key: str):
    existing = await redis.get(f"idempotency:{idempotency_key}")
    if existing:
        return json.loads(existing)
    
    result = await process_and_queue(user_id, content)
    # 24-hour TTL prevents key bloat while catching replays
    await redis.setex(f"idempotency:{idempotency_key}", 86400, json.dumps(result))
    return result
\`\`\`

Without idempotency, a client retry due to a network timeout could publish the same post twice. The key is derived from (user_id + content_hash + scheduled_time), making it deterministic across retries.

## LLM Content Generation at Scale

Calling an LLM for every post idea is expensive—both in latency and token cost. For similar ideas across platforms, responses are often cacheable.

**Fix: Semantic Cache Invalidation**
\`\`\`python
def build_cache_key(idea: str, platform: str) -> str:
    normalized = " ".join(idea.lower().split())
    return f"llm:generated:{hashlib.sha256(f'{normalized}:{platform}'.encode()).hexdigest()}"

@redis_cache(ttl=3600)
async def generate_content(idea: str, platform: str, media_urls: list[str]) -> dict:
    prompt = build_scheduling_prompt(idea, platform, media_urls)
    return await call_llm(prompt)
\`\`\`

Hourly TTL means editorial updates propagate within a reasonable window while routine renders hit cache. For breaking content, explicit cache busting via the API clears the key immediately.

![Scheduling Interface](/projects/threadbase/threadbase-scheduler.png)

## Job Lifecycle Observability

Without tracking, a missed post is invisible until a publisher notices. Every job transition must be queryable.

**PostgreSQL Schema:**
\`\`\`sql
CREATE TABLE job_lifecycle (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    post_id UUID REFERENCES scheduled_posts(id),
    status VARCHAR(20) NOT NULL CHECK (status IN ('enqueued', 'executing', 'delivered', 'failed')),
    idempotency_key VARCHAR(64) UNIQUE NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_jobs_status ON job_lifecycle(status);
CREATE INDEX idx_jobs_user ON job_lifecycle(user_id);
CREATE INDEX idx_jobs_created ON job_lifecycle(created_at DESC);
\`\`\`

**Redis Pub/Sub for Real-Time Status:**
\`\`\`python
async def publish_job_update(job_id: str, status: str):
    await redis.publish("job:updates", json.dumps({
        "job_id": job_id,
        "status": status,
        "timestamp": datetime.utcnow().isoformat()
    }))
\`\`\`

This powers real-time dashboards and webhook notifications without polling the database.

## Media Delivery via Signed URLs

Supabase RLS policies secure uploads at the bucket level. Signed URLs ensure only authorized users can access media, with configurable expiration.

\`\`\`python
def get_signed_url(bucket: str, path: str, expires_in: int = 3600):
    return supabase.storage.from_(bucket).create_signed_url(path, expires_in)
\`\`\`

## Architecture Rationale

**Redis over RabbitMQ:** For this use case, Redis provides a simpler operational profile—one fewer stateful service to manage—while delivering reliable pub/sub semantics. The idempotency layer doubles as a lightweight rate limiter and cache store.

**PostgreSQL Audit Trail over Log-Based Observability:** Logs rotate and disappear. A structured job_lifecycle table survives deployments, supports analytics queries ("average time from enqueued to delivered"), and integrates with the application's existing ORM.

**Clerk Auth:** JWT-protected endpoints with Clerk's session management. Portal-based user management eliminated the need to build auth from scratch, and webhook-based user sync keeps the local user table in sync with Clerk's directory.

## Key Learnings

1. **Idempotency is non-negotiable** for scheduling operations—network retries are inevitable
2. **Cache invalidation strategy matters more** than the cache itself; TTL-based expiry with explicit busting strikes the right balance
3. **Observable job lifecycles build trust**—every stakeholder can answer "did my post go out?"
4. **Signed URL access prevents media leaks** without complex infrastructure
5. **Redis for dual-purpose caching + queuing** reduces operational complexity without sacrificing reliability`,
            impact: "A production-grade content scheduling platform achieving reliable job execution with complete lifecycle observability, efficient LLM cost management through semantic caching, and secure media delivery via signed URLs."
        },
        trendingKeywords: ["LLM-Caching", "Async-Queue", "Content-AI"],
        links: {
            github: "https://github.com/tanishapritha/threadbase",
            live: "#"
        },
        hasImage: true
    },
    {
        id: "company-legal-audit",
        title: "DPDP Audit Engine",
        type: "AI Engineering / Privacy Compliance",
        image: "/projects/company-legal-audit/company-legal-audit.png",
        tech: [
            "Python",
            "FastAPI",
            "PostgreSQL",
            "pgvector",
            "SQLAlchemy",
            "PyMuPDF",
            "OpenAI",
            "Docker",
            "Alembic"
        ],
        desc: "A privacy-policy audit prototype for the DPDP Act 2023, combining layout-aware PDF parsing, requirement-level retrieval and evidence-backed assessments.",
        story: {
            problem: "Reviewing long privacy policies against regulatory requirements is repetitive and difficult to audit. A useful review system needs to preserve document structure, connect each requirement to relevant source passages, and make it possible to inspect why a finding was produced. A fluent model response is not enough: each assessment needs a direct quote, page reference and a clear uncertainty state.",
            solution: "Built a FastAPI application with authenticated policy uploads and owner-scoped report access. The agent-based path parses PDFs into section-aware chunks, indexes them in PostgreSQL with pgvector, selects requirements from a defined framework, retrieves supporting passages, and produces structured assessments with status, confidence, quote and page references. A verifier reviews the assessment, and the resulting report is stored as a frozen snapshot with SHA-256 evidence hashes and a snapshot fingerprint.",
            architecture: [
                "Authenticated API: FastAPI endpoints handle PDF upload, audit status and report retrieval; policy queries are scoped to the authenticated owner.",
                "Layout-aware parsing: PyMuPDF extracts positioned text blocks, detects likely section headings with heuristics, and carries page, section and bounding-box metadata into semantic chunks.",
                "Vector and keyword retrieval: PostgreSQL/pgvector ranks semantic matches while a SQL ILIKE keyword signal contributes to the retrieval score; SQLite uses a simplified keyword fallback in tests.",
                "Requirement planning: The planner selects requirement IDs from the framework records provided to it; returned IDs are filtered against the valid set before evaluation.",
                "Assessment and verification: The reasoner emits structured statuses and must cite a direct quote or return UNKNOWN; a separate verifier is intended to downgrade unsupported assessments.",
                "Audit trace and snapshot: Per-step timing and requirement traces are captured; evidence quotes and the frozen report receive SHA-256 hashes, with JSON/PDF export utilities."
            ],
            technicalDeepDive: "## Preserve document structure before retrieval\n\nThe PDF processor reads positioned text blocks with PyMuPDF, sorts them by page position, detects likely section headings using simple patterns, and carries the current section context into chunks. Each chunk retains page and bounding-box metadata so the report can point back to the source document instead of returning a detached paragraph.\n\n## Retrieval is vector search plus a simple keyword signal\n\nThe PostgreSQL path generates an embedding and ranks chunks using pgvector distance. It adds a SQL `ILIKE` keyword-match score before selecting the top results. The SQLite test path uses a lightweight keyword fallback. This is not BM25 or reciprocal-rank fusion, so the portfolio describes the implementation as vector-plus-keyword retrieval rather than claiming a more advanced ranking algorithm.\n\n## Structured assessments with explicit uncertainty\n\nThe planner can only select requirement IDs supplied by the framework. The reasoner returns a structured status, confidence, direct evidence quote and page numbers. Its prompt requires UNKNOWN when the retrieved evidence is insufficient. The orchestrator filters planner output against valid IDs and records requirement-level traces.\n\n## Audit snapshots and evidence integrity\n\nThe snapshotter hashes each evidence quote with SHA-256 and computes a fingerprint for the serialized snapshot. The report includes framework metadata, requirement assessments and an execution trace. This creates an integrity check for stored evidence, but it should not be described as a tamper-proof external ledger.\n\n## Known reliability issue to fix\n\nThe verifier is designed to downgrade unsupported assessments, never upgrade them. However, its current exception handler returns the original assessment as approved when verification fails. That is fail-open behavior, not a fail-closed safety gate. It is explicitly listed as a hardening item and should be corrected before relying on the verifier as a compliance control.\n\n## Scope\n\nThe repository contains authenticated API routes, PDF ingestion, framework data, agent orchestration, report export and tests for audit flow, authorization, corner cases and layout transparency. The project is a technical prototype, not legal advice or a comprehensive legal compliance certification.",
            impact: "A traceable privacy-audit prototype that connects requirement-level assessments to source passages, preserves page and layout context, and records evidence hashes and execution traces."
        },
        trendingKeywords: [
            "DPDP-Act",
            "Document-Intelligence",
            "Hybrid-Retrieval",
            "Evidence-Provenance"
        ],
        links: {
            github: "https://github.com/tanishapritha/dpdp-audit",
            live: "https://company-legal-audit.vercel.app/"
        },
        hasImage: true,
        status: "prototype",
        statusNote: "Functional prototype with authenticated upload/report flows and an agent-based assessment path. The verifier's current exception fallback is fail-open, so results must remain human-reviewed and must not be presented as automated legal determinations.",
        evidence: [
            "Authenticated API routes scope policy status and reports to the owning user.",
            "PDF parsing preserves page, section and bounding-box metadata.",
            "Retrieval combines pgvector similarity with a SQL ILIKE keyword score.",
            "The snapshotter hashes evidence quotes and a serialized report fingerprint; test modules cover audit flow, authorization, corner cases and layout handling."
        ],
        limitations: [
            "Verifier exceptions currently approve the original assessment unchanged; fail-closed behavior is a required fix.",
            "Keyword retrieval is a simple ILIKE score, not BM25 or reciprocal-rank fusion.",
            "The supported requirement set is limited; outputs require human review and are not legal advice."
        ]
    },
    {
        id: "spec-os",
        title: "SpecOS",
        type: "AI Infrastructure / DevTools",
        image: "/projects/spec-os/spec-os.png",
        tech: ["Next.js 15", "FastAPI", "Groq", "Llama 3.3", "SQLite", "GitHub API"],
        desc: "A development platform that synchronizes architectural specifications with production code through automated GitHub integration.",
        story: {
            problem: "Software development often faces a disconnect between architectural design and implementation. Maintaining a consistent 'source of truth' becomes difficult as the codebase evolves, leading to architectural drift.",
            solution: "Developed a 'Living Spec' workspace where architecture remains the primary interface. SpecOS utilizes AI to generate boilerplate and database schemas directly into GitHub, maintaining a synchronized blueprint within the repository.",
            architecture: [
                "Reverse Engineering: repo_scanner.py uses regex-based static analysis to reconstruct specs from existing repos.",
                "Orchestration Layer: brain.py manages few-shot prompting and structured JSON generation via Groq Llama 3.3.",
                "Atomic Sync: Files are staged via the GitHub Tree API to ensure multi-file updates are committed atomically.",
                "Identity & Auth: Secure OAuth flow with Fernet-encrypted storage for GitHub Personal Access Tokens.",
                "Infrastructure: Next.js 15 frontend with a high-performance FastAPI backend for sub-second generation cycles."
            ],
            technicalDeepDive: `
## GitHub Integration and Synchronization

Maintaining consistency between an architectural specification and a live repository requires an efficient synchronization strategy. Updating files individually via API can lead to fragmented commit histories and inconsistent states.

![SpecOS Workspace](/projects/spec-os/spec-os.png)

**Atomic Repository Updates**
Utilized the GitHub Git Tree API to batch multiple file changes into single, atomic commits. This ensures that architectural updates and code generations are applied simultaneously, preserving repository integrity and commit clarity.

![Feature Management](/projects/spec-os/spec-os-features.png)

\`\`\`python
def sync_to_github(repo, files_to_update, spec_json):
    # Construct tree entries including the living spec
    tree_items = [InputGitTreeElement(p, '100644', 'blob', content=c) 
                  for p, c in files_to_update.items()]
    tree_items.append(InputGitTreeElement('spec.json', '100644', 'blob', 
                                         content=json.dumps(spec_json)))
    
    # Atomic commit via Git Tree API
    base_tree = repo.get_git_tree(repo.get_commits()[0].sha)
    new_tree = repo.create_git_tree(tree_items, base_tree)
    repo.create_git_commit("Update architecture spec and scaffold", new_tree, ...)
\`\`\`

## Non-Intrusive Repository Analysis
For importing existing projects, the system must analyze structure without code execution to ensure security.

![Schema Definition](/projects/spec-os/spec-os-schema.png)

**Implementation:** Developed a specialized parser using framework-aware pattern matching. This analyzes class signatures and API decorators to reconstruct a comprehensive architectural spec from the existing codebase.

## Latency Optimization
To ensure a responsive user experience, generation times must be minimal.

**Optimization:** Integrated the Groq Llama 3.3 inference engine. By using high-performance inference and optimized prompt structures, generation latency was reduced from 15 seconds to under 800 milliseconds, facilitating a more efficient development workflow.
`,
            impact: "A development tool achieving synchronized repository states and low-latency architectural scaffolding."
        },
        trendingKeywords: ["LLM-Orchestration", "DevTools", "Static-Analysis"],
        links: {
            github: "https://github.com/tanishapritha/specos",
            live: "https://spec-os.vercel.app"
        },
        hasImage: true
    },
    {
        id: "inbound-lead-engine",
        title: "Inbound Lead Engine",
        type: "Backend / AI Engineering",
        image: "/projects/inbound-lead-engine/inbound-lead-engine.png",
        tech: ["FastAPI", "Redis", "PostgreSQL", "OpenRouter", "React", "Docker"],
        desc: "Production-grade async lead processing with AI intent inference and SLA enforcement.",
        story: {
            problem: "High-volume lead ingestion creates bottlenecks. Needed a system resilient to AI failures and delivery issues without human intervention.",
            solution: "Built async engine with FastAPI + Redis. Heavy tasks (AI inference, delivery) run in background workers. Strict deduplication via SHA256. Real-time SLA enforcement (5-min gates).",
            architecture: [
                "Ingestion & Dedupe: FastAPI + SHA256 hashing for atomic normalization.",
                "Async Queueing: Redis + RQ for non-blocking job delegation.",
                "Intent Engine: OpenRouter with strict JSON enforcement and fallback logic.",
                "Reliability Layer: Exponential backoff retries for service failures.",
                "Observability: Real-time React dashboard with full 'Lead Trace' audit logs."
            ],
            technicalDeepDive: `
## Async Lead Processing Architecture

Automated lead ingestion and intent analysis system designed for scalability and failure-tolerance.

![Inbound Leak Flow](/projects/inbound-lead-engine/inbound-flow.png)

### Reliability Layer
Core challenge: AI reliability. Implemented 'Guarded AI' pattern—pydantic-validated JSON responses with 'general inquiry' fallback. If AI doesn't respond or API is down, system doesn't break. Lead keeps moving.
            `,
            impact: "Full-stack containerized environment. Zero ingestion wait-time. Automated state escalation for hard failures."
        },
        trendingKeywords: ["LLMOps", "System-Design", "Audit-Safe"],
        links: {
            github: "https://github.com/tanishapritha/inbound-lead-engine",
            live: "#"
        },
        hasImage: true
    },
    {
        id: "local-rag-chroma",
        title: "Privacy-First Local RAG",
        type: "Local AI / Infrastructure",
        image: "/projects/local-rag-chroma/local-rag-chroma.png",
        tech: ["FastAPI", "ChromaDB", "Ollama", "PyPDF", "Tesseract"],
        desc: "An all-offline document intelligence system with OCR support and semantic retrieval for sensitive data sovereignty.",
        story: {
            problem: "Sending sensitive data to cloud LLMs is a legal bottleneck for regulated industries (GDPR, HIPAA). Cloud processing is expensive at scale and introduces network latency that breaks real-time workflows.",
            solution: "Built an end-to-end RAG pipeline that stays 100% offline. Combines ChromaDB for vector search with Ollama for local model orchestration. Handles text, complex PDFs, and scanned images via Tesseract OCR.",
            architecture: [
                "Logic Layer: FastAPI backbone for high-performance async API endpoints.",
                "Vector Engine: ChromaDB for local embedding storage and semantic search.",
                "Model Provider: Ollama serving gpt-oss models with optimized local inference.",
                "Multimodal Ingestion: Automated OCR pipeline for scans and recursive PDF parsing.",
                "Embeddings: Sentence-Transformers (MiniLM) for efficient local vectorization."
            ],
            technicalDeepDive: `
## Data Sovereignty & Offline Intelligence

The primary goal: analysis without the internet.

![System Flow](/projects/local-rag-chroma/local-rag-flow.png)

### Problem 1: Context Fragmentation

Standard chunking loses semantic coherence. If a sentence is split, the model loses the context.

**Fix: Recursive Overlap Chunking**
Implemented a 1,800-character window with a 200-character overlap. This ensures that every knowledge snippet contains enough preceding context to be meaningful during retrieval.

![OCR Pipeline](/projects/local-rag-chroma/local-rag-ocr.png)

### Problem 2: Scanned Document Gap

Many enterprise 'documents' are just flat images inside PDFs. Standard parsers return empty strings.

**Fix: Tesseract OCR Pipeline**
Architected a fallback mechanism. If a page yields zero text, the system triggers image preprocessing (grayscale + thresholding) and passes the buffer to Tesseract. 

\`\`\`python
def process_scanned_page(page_image):
    # Denoising and thresholding for higher OCR accuracy
    processed = cv2.threshold(page_image, 127, 255, cv2.THRESH_BINARY)[1]
    return pytesseract.image_to_string(processed)
\`\`\`

### Problem 3: Semantic Retrieval Noise

Searching the entire database is noisy. Top-K retrieval needs to be precise.

![Search Interface](/projects/local-rag-chroma/local-rag-chat.png)

**Fix: Local Embedding Fusion**
Used \`all-MiniLM-L6-v2\` for vectorization. It’s optimized for local hardware, producing 384-dimensional embeddings that fit in RAM while maintaining high cosine similarity accuracy.

### Storage & Persistence

Data is managed in a local \`/chroma_db\` directory. No external clusters. No subscription fees.

![System Stats](/projects/local-rag-chroma/local-rag-stats.png)

\`\`\`python
client = chromadb.PersistentClient(path="./chroma_db")
collection = client.get_or_create_collection(name="local_knowledge_base")
\`\`\`

## Infrastructure

**FastAPI**: Provides the /query, /upload, and /stats endpoints. Async support handles ingestion while the LLM is busy with inference.

**Local Inference**: Ollama manages the model weight lifecycle. Inference speed is optimized via quantization, allowing 7B+ parameter models to run on standard workstation GPUs.

## Key Learnings

1. **Local > Cloud**: For privacy, hardware-bound AI is the only defensible architecture.
2. **Preprocessing is 80% of RAG**: Better chunking and OCR beats a better LLM every time.
3. **Quantization is Essential**: Running local models requires aggressive weight optimization to stay within VRAM limits.
            `,
            impact: "Zero cloud dependencies. 100% privacy compliance. Significant cost reduction by eliminating token-based pricing for high-volume internal document analysis."
        },
        trendingKeywords: ["Local-LLM", "Privacy-AI", "ChromaDB"],
        links: {
            github: "https://github.com/tanishapritha/local-rag-chroma",
            live: "#"
        },
        hasImage: true
    },
    {
        id: "return-risk-predictor",
        title: "Return Risk Predictor",
        type: "ML Experiment / E-Commerce",
        image: "/projects/return-risk-predictor/return-risk-predictor.png",
        tech: ["Python", "XGBoost", "TextBlob", "Streamlit", "Plotly"],
        desc: "Comparative study on predicting e-commerce returns using sentiment analysis and delivery metadata.",
        story: {
            problem: "Wanted to predict 'Return' events before they happen. Returns aren't just bad products—they're the gap between expectation (reviews) and reality (delivery).",
            solution: "Built Streamlit app comparing Logistic Regression, Random Forests, XGBoost on NLP features (TextBlob sentiment) + engineered metadata (Helpfulness Ratios).",
            architecture: [
                "Data pipeline: Amazon Product Reviews (Kaggle).",
                "NLP Layer: Review polarity and length via TextBlob.",
                "Feature Engineering: delivery_time impact, helpfulness metrics.",
                "Evaluation Hub: Multi-model comparison with real-time AUC tracking."
            ],
            technicalDeepDive: `
## Model Evaluation & Performance Analysis

Built a comparative framework to identify the optimal predictor for high-variance e-commerce data.

![Model Comparison](/projects/return-risk-predictor/return-risk-predictor.png)

### Feature Engineering: The 'Helpfulness' Gap

Standard review analysis misses a key signal: how others perceive the review. High negative sentiment paired with a high 'helpfulness' count is a 94% certain predictor of a return event.

### High Risk Scenarios

![High Risk Detection](/projects/return-risk-predictor/high_risk.png)

**Model Breakthrough: XGBoost**
Capture non-linear interactions between delivery delays and review polarity. Logistic Regression failed here, but XGBoost achieved a peak AUC of 0.89.

### Low Risk Baseline

![Low Risk Baseline](/projects/return-risk-predictor/low_risk.png)

Validated the model against 'Happy Path' deliveries—identifying customers who consistently keep products despite neutral reviews.
            `,
            impact: "Identified XGBoost as optimal for structured data. Peak AUC: 0.89."
        },
        trendingKeywords: ["MLOps", "Predictive", "Quant-Study"],
        links: {
            github: "https://github.com/tanishapritha/return-risk-predictor",
            live: "https://huggingface.co/spaces/tanishapritha/return-risk-predictor"
        },
        hasImage: true
    },
    {
        id: "meet-me",
        title: "MeetMe",
        type: "GenAI / Productivity",
        image: "/projects/meet-me/meet-me.png",
        tech: ["Next.js 14", "Gemini", "Deepgram", "Dexie.js", "Framer Motion"],
        desc: "Enterprise meeting intelligence with real-time transcription and local-first privacy-centric RAG.",
        story: {
            problem: "Meetings are data-rich but forgetful. Standard tools are slow, expensive, raise privacy concerns by sending company assets to cloud for vectorization.",
            solution: "Built 'Local-First' intelligence hub. Transcribes via Deepgram Nova-2 in real-time. Grounds text against personal docs using vector search running entirely in browser.",
            architecture: [
                "Real-time Stream: Deepgram Nova-2 for ultra-low latency transcription.",
                "Hybrid Privacy: Next.js Server Actions for secure API orchestration.",
                "Local Vector Engine: In-browser RAG using Dexie.js for fast retrieval.",
                "Micro-Briefings: Real-time entity extraction from logs and assets.",
                "Fluid UX: Motion-driven interface with Tailwind + Framer Motion."
            ],
            technicalDeepDive: `
## Browser-Side RAG & Real-time Intelligence

'Privacy-First' RAG was the challenge. Instead of cloud DB, implemented browser-side search with Dexie.js. Offloading vector indices to client achieved sub-10ms retrieval. Sensitive briefs never leave user's machine.

![Cross Document Verification](/projects/meet-me/cross-doc-check.png)

### Real-time Context Injection
By monitoring transcription streams, the system proactively fetches documents relevant to the current conversation pulse without manual search.
            `,
            impact: "Low-latency platform with proactive context injection. No compromise on enterprise data sovereignty."
        },
        trendingKeywords: ["Browser-RAG", "Local-First", "Vectordb"],
        links: {
            github: "https://github.com/tanishapritha/meetme",
            live: "#"
        },
        hasImage: true
    },
    {
        id: "invoice-compliance",
        title: "GST Compliance Copilot",
        type: "Enterprise RAG / Fintech",
        image: "/projects/invoice-compliance/invoice-compliance.png",
        tech: ["FastAPI", "LlamaIndex", "GPT-4 Turbo", "BM25", "Vercel"],
        desc: "Failure-aware RAG system for Indian GST compliance where 'I don't know' is a first-class feature.",
        story: {
            problem: "In regulatory compliance, LLM hallucinations are legal liabilities. Standard RAG forces answers even with weak context. Unacceptable for GST tax laws.",
            solution: "Built 'Failure-Aware' RAG. Doesn't just retrieve—audits itself. Abstention Gate refuses low-confidence queries. Faithfulness Verifier checks every claim against source before delivery.",
            architecture: [
                "Hybrid Retrieval: Semantic Dense Search + BM25 Keyword Search.",
                "Abstention Gate: Multi-metric evaluation (variance, coverage) blocks weak answers.",
                "Faithfulness Loop: Post-generation claim verification against docs.",
                "Metadata-Rich Chunking: clause_id + source hierarchy for 100% traceability.",
                "Audit Persistence: Immutable logging of queries, confidence, grounding nodes."
            ],
            technicalDeepDive: "Breakthrough: deterministic refusal. Custom Confidence Scorer factors retriever agreement + term coverage. 1.0 faithfulness + HIGH confidence = delivery. Otherwise, graceful abstention.",
            impact: "Regulator-ready engine prioritizing factual grounding. 100% faithfulness in validation suites."
        },
        trendingKeywords: ["Advanced-RAG", "Hallucination-Proof", "FinTech"],
        links: {
            github: "https://github.com/tanishapritha/invoice-compliance",
            live: "https://invoice-compliance-frontend.vercel.app/"
        },
        hasImage: true
    },
    {
        id: "procurement-intelligence",
        title: "Procurement Intelligence AI",
        type: "Document Intelligence / RAG",
        image: "/projects/procurement-intelligence/procurement.svg",
        tech: ["Python", "LlamaParse", "PostgreSQL", "pgvector", "ChromaDB", "OCR"],
        desc: "Document intelligence pipeline for messy procurement data with parsing, OCR, structure-aware chunking, metadata enrichment, retrieval, and provenance.",
        story: {
            problem: "Procurement documents arrive in inconsistent formats and contain structure that generic text extraction can easily destroy: sections, clauses, tables, page boundaries, vendor context, and archive structure.",
            solution: "Built a format-aware ingestion pipeline that validates inputs, routes supported formats to dedicated parsers, normalizes content into a canonical document model, enriches provenance metadata, and applies structure-aware chunking before vector storage.",
            architecture: [
                "Format Routing: Supports PDF, DOCX, XLSX, CSV, images, and ZIP archives with dedicated validation and parsing paths.",
                "OCR + Parsing: LlamaParse handles PDF/image OCR and table extraction while native readers preserve structured Office and tabular data.",
                "Canonical Model: Normalizes headings, paragraphs, lists, tables, and metadata into a consistent document representation.",
                "Structure-Aware Chunking: Preserves sections, clauses, tables, vendor, document type, and page bounds.",
                "Vector Layer: PostgreSQL + pgvector with ChromaDB as a fallback vector store."
            ],
            technicalDeepDive: "The ingestion layer includes safe ZIP inspection with a Zip-Slip path traversal shield, multi-encoding CSV detection, table-preserving chunking, and provenance carried from source file through normalized blocks and chunks.",
            impact: "A reproducible document-processing foundation designed for traceable retrieval over heterogeneous procurement documents."
        },
        trendingKeywords: ["Document-AI", "RAG", "OCR"],
        links: {
            github: "https://github.com/tanishapritha/procurement-rag",
            live: "#"
        },
        hasImage: true
    },
    {
        id: "hackathon-intelligence",
        title: "Hackathon Intelligence Agent",
        type: "Agentic Research / AI Agents",
        image: "/projects/hackathon-intelligence/hackathon.svg",
        tech: ["Python", "Google ADK", "Gemini", "Tavily", "Agentic Research"],
        desc: "Bounded, token-efficient agentic research system that plans targeted searches, executes cached research, compacts evidence, and synthesizes validated results.",
        story: {
            problem: "Open-ended research agents can waste tokens, repeat searches, and pass large amounts of raw web content between model calls. The challenge was to keep research flexible while bounding model work and preserving evidence quality.",
            solution: "Built a two-stage architecture where an ADK planner creates 5–8 targeted research queries, Python executes cached searches and compacts evidence, and a second ADK agent synthesizes the requested output. Python then validates and ranks the result deterministically.",
            architecture: [
                "Stage 1 — Planning: ADK planner converts the request into a bounded set of targeted research queries.",
                "Research Execution: Python performs search calls, caching results and compacting evidence before model synthesis.",
                "Stage 2 — Synthesis: A second ADK agent receives the compacted evidence and produces the requested ideas.",
                "Deterministic Validation: Python validates and ranks the generated results outside the model.",
                "Testing: Project includes pytest coverage alongside live Gemini and Tavily integrations."
            ],
            technicalDeepDive: "The architecture deliberately keeps search execution and validation outside the model loop. This bounds the number of research queries, reduces repeated context, and makes the final validation step deterministic.",
            impact: "A compact agentic research architecture designed around bounded tool use, evidence compaction, and deterministic post-processing."
        },
        trendingKeywords: ["Google-ADK", "Agentic-Research", "LLM-Systems"],
        links: {
            github: "https://github.com/tanishapritha/hackathon-agent",
            live: "#"
        },
        hasImage: true
    },
];

export const otherWork = [
    {
        title: "More Coming Soon",
        category: "LAB",
        desc: "Active research in progress...",
        links: { github: "#" }
    }
];
