---
title: Learning Roadmap
---

# Full-Stack, AI Systems & FDE Learning Roadmap

This roadmap organizes modern **Full-Stack, AI Systems, and Forward Deployed Engineering (FDE)** preparation into **6 Mutually Exclusive, Collectively Exhaustive (MECE) Domains** (updated for late-2026 production architectures). Every linked chapter includes collapsible **Core Takeaways & Trade-off Matrices** (`<AnswerReveal>`). Audit each domain's checkpoints, mark your confidence in the [Interactive Study Hub](/en/practice/), and jump directly via `#section` anchors to close any gap.

---

## Domain 1: Client & Modern Web

Durable mastery of browser mechanics, JavaScript/TypeScript execution, and modern rendering architectures eliminates entire classes of UI, performance, and state bugs.

**Key Checkpoints:**
- **HTML5 Semantics, Accessibility & Modern CSS**: Landmark elements, keyboard navigation, ARIA discipline, cascade layers, BFC, stacking contexts, Flexbox/Grid, Container Queries (`@container`), **View Transitions API**, and **CSS Anchor Positioning**.
- **Browser Storage & HTTP Semantics**: Cookies (`HttpOnly`, `SameSite`, `Secure`), `localStorage`/`IndexedDB`/`OPFS`, Cache-Control, `ETag`/304 revalidation, and CORS preflight (`OPTIONS`).
- **Deep JavaScript & TypeScript**: Lexical environments, closures, `this`/prototypes, microtasks vs. macrotasks, V8 memory/GC, discriminated unions, narrowing, generics, mapped/conditional types, **`isolatedDeclarations`**, and the **native TypeScript compiler direction** for fast monorepo typechecking.
- **Modern Frameworks & Runtimes**: **React 19 + React Compiler**, Fiber reconciliation, Transitions/Suspense, and React Server Components (RSC); Vue 3 `Proxy` reactivity; CSR/SSR/SSG/Islands architectures; **Node.js 24 native TypeScript execution & `node:sqlite`** alongside Edge worker constraints.

**Study Links:** [Basic Chapter](/guide/basic) · [Advanced & TS Chapter](/guide/advanced) · [Framework Chapter](/guide/framework) · [Events Deep-Dive](/Collection/Events) · [Interactive Study Hub](/en/practice/)

---

## Domain 2: Backend, APIs, Auth & Data Layer

Full-Stack and FDE engineers own the contract between UI, APIs, security boundaries, and persistent data—preventing race conditions, silent corruption, and authorization leaks.

**Key Checkpoints:**
- **API Contracts & Protocol Design**: REST resource modeling, GraphQL query boundaries, gRPC/tRPC type-safe RPC, cursor vs. offset pagination, schema versioning, rate limiting, and idempotency keys.
- **Authentication, Authorization & Multi-Tenancy**: **Passkeys (WebAuthn) & OAuth 2.1**, OIDC, session cookies vs. JWT revocation, RBAC/ABAC policy enforcement, CSRF protection, and tenant-scoped RLS data isolation.
- **Data Modeling, Postgres Unified Stack vs. Analytical Split**: Relational schema design, B-Tree vs. LSM-Tree indexes, ACID isolation levels, optimistic vs. pessimistic locking, N+1 elimination, and knowing when to keep workloads on a **Postgres Unified Stack** (`JSONB` + `pgvector` + FTS + queues) versus splitting out an **analytical OLAP engine** (DuckDB / ClickHouse / Iceberg).
- **Durable Execution, Local-First Sync & Distributed State**: **[Durable Execution & Saga Compensation](/coding/durable-workflow)** (checkpointed replay, idempotent steps, compensating rollbacks), **[Local-First Sync Engines](/system-design/#local-first-sync)** (offline-first replication, vector clocks/CRDTs, conflict reconciliation), cache-aside/stampede mitigation, transactional outbox, and webhook retries.

**Study Links:** [Backend & Data Chapter](/guide/backend-data) · [Architecture Chapter](/guide/architecture) · [Durable Workflow Lab](/coding/durable-workflow) · [Local-First Sync Design](/system-design/#local-first-sync) · [Interactive Study Hub](/en/practice/)

---

## Domain 3: Engineering, Cloud & Observability

Production velocity depends on deterministic builds, automated quality gates, safe cloud rollouts, and end-to-end telemetry from browser interactions to backend traces and LLM spans.

**Key Checkpoints:**
- **Build Toolchains & Monorepos**: Native ESM, **Rolldown/Vite** unified Rust bundling pipeline, tree-shaking, code splitting, and workspace dependency governance.
- **Testing Pyramids, CI/CD & Supply Chain Security**: Unit/contract tests (Vitest), end-to-end browser verification (Playwright), type checking, automated audits, **SBOM (Software Bill of Materials) generation & CI supply chain security** (build provenance attestations, lockfile integrity, and dependency pinning).
- **Cloud & Deployment Primitives**: Containers, serverless/Edge runtime budgets, environment configuration, zero-downtime blue-green/canary rollouts, and feature flag kill switches.
- **Unified OpenTelemetry (RUM + Trace + GenAI) & Core Web Vitals**: Correlating browser **RUM** (LCP, INP, CLS), distributed **`traceparent` traces**, and **GenAI semantic spans** (TTFT, token budgets, tool latency) alongside structured logging and SLI/SLO error budgets.

**Study Links:** [Engineering Chapter](/guide/engineering) · [Interactive Study Hub](/en/practice/)

---

## Domains 4 & 5: AI Systems & Forward Deployed Engineering {#ai-and-fde}

Building real AI products and deploying them into messy enterprise environments requires both deep LLM/agent engineering and field-tested customer integration discipline.

### Domain 4: AI Systems, RAG & Agentic Architecture

**Key Checkpoints:**
- **LLM Serving, Prefix Caching & Streaming Interfaces**: Fetch `ReadableStream` and SSE token streaming, incremental Markdown/code rendering, request cancellation (`AbortController`), structured JSON outputs, and **Prompt Prefix Caching & Subagent Isolation** to cut TTFT/token cost while preventing context pollution.
- **Hybrid RAG, ACL Pre-Filtering & Golden Eval**: Document chunking strategies, **hybrid retrieval (dense embeddings + BM25 RRF fusion)**, reranking, **pre-filter tenant ACL enforcement**, citation grounding, and offline/online regression scoring ([Hybrid RAG & Eval Lab](/coding/hybrid-rag-eval)).
- **MCP, Agent Skills & Sandboxed Coding Agent Harness**: Multi-step tool-calling state machines, **MCP (Model Context Protocol) & Agent Skills**, human-in-the-loop approval gates, bounded retries, and **[Sandboxed Coding Agent Harness](/system-design/#coding-agent-harness)** isolation (worktree/container sandboxes, deterministic test gates, blast-radius budgets).
- **AI Security Guardrails & Eval Gates**: **[Tool Poisoning & Confused Deputy Guardrails](/coding/mcp-sandbox-guard)** (validating MCP tool descriptors, least-privilege capability tokens, cross-tool isolation), golden evaluation datasets, hallucination/precision/recall metrics, prompt injection defense, and PII redaction.

**Study Links:** [AI Systems Chapter](/guide/ai-systems) · [Hybrid RAG & Eval Lab](/coding/hybrid-rag-eval) · [MCP Sandbox Guard Lab](/coding/mcp-sandbox-guard) · [Agent Tool Loop Lab](/coding/agent-tool-loop) · [Coding Agent Harness Design](/system-design/#coding-agent-harness) · [Interactive Study Hub](/en/practice/)

### Domain 5: Forward Deployed Engineering (FDE) & Enterprise Integration

**Key Checkpoints:**
- **Ambiguous Problem Framing & 1-Week Golden Eval Onboarding**: Translating unstructured customer pain points into concrete technical specs, fast time-to-value milestones, and **1-week Golden Eval onboarding** (turning real customer edge cases and failure modes into an automated regression baseline in week one).
- **Enterprise AI Two-Layer Deterministic Reconciliation**: Pairing probabilistic LLM extraction/reasoning with a **deterministic reconciliation layer** (strict schema validation, ledger/invariant assertions, idempotent commits, and human escalation queues) so silent AI drift never corrupts systems of record.
- **Messy Data & Legacy Integration**: Adapting to inconsistent customer schemas, rate-limited vendor APIs, batch ETL vs. webhook reconciliation, and graceful handling of partial failures.
- **Production Hardening, Compliance & Field-to-Platform Leverage**: Enterprise SSO/SAML integration, tenant isolation, audit trails, upstream fallback degradation, and abstracting recurring customer adapters back into core platform primitives.

**Study Links:** [FDE Chapter](/guide/fde) · [Live Debugging Lab](/coding/live-debugging) · [Interactive Study Hub](/en/practice/)

---

## Domain 6: Practical Coding, Live Debugging & End-to-End System Design

Apply domains 1–5 under realistic interview constraints: clean TypeScript under time pressure, systematic root-cause debugging, AI security guardrails, end-to-end architecture design, and CS first principles.

**9 Coding, AI Security & Live Debugging Labs:**
- **[Webhook Idempotency & Rate Limiter](/coding/webhook-idempotency)** — HMAC-SHA256 constant-time verification, anti-replay window, idempotent state transitions, and per-tenant token bucket limiting.
- **[Interruptible Agent Tool Loop](/coding/agent-tool-loop)** — Bounded tool execution, schema validation, `AbortSignal` cancellation, budget guards, and structured step tracing.
- **[Hybrid RAG, ACL & Eval Scoring](/coding/hybrid-rag-eval)** — Dense + BM25 RRF fusion, pre-filter tenant ACL enforcement, and Recall@K / MRR / Faithfulness evaluation scoring.
- **[Durable Workflow & Saga Compensation](/coding/durable-workflow)** — Persistent step checkpointing, deterministic replay, idempotent side effects, and compensating rollback transactions.
- **[MCP Tool Registry & Sandbox Guard](/coding/mcp-sandbox-guard)** — Defense against MCP tool poisoning and confused-deputy escalation with least-privilege capability checks.
- **[Live Debugging Triage](/coding/live-debugging)** — Reverse-proxy SSO redirect loops, SSE first-byte buffering & disconnect token burn, and concurrent webhook double-crediting.
- **[45-Minute In-Memory File Manager](/coding/file-manager)** — Timed machine-test simulation testing VFS tree modeling, navigation history, file cursors, and inverted-index search.
- **[Async Concurrency Pool, Promise & Retry](/coding/async-and-promise)** — Bounded worker queues, exponential backoff with jitter, cancellation, and `Promise.allSettled` orchestration.
- **[Fisher–Yates Shuffle](/coding/shuffle)** — Unbiased in-place permutation, uniformity proof, and distribution validation.
- *(Classic JS Deep-Dive: **[EventEmitter / Pub-Sub](/Collection/Events)** — safe `on`/`once`/`off`/`emit` dispatch without listener mutation bugs.)*

**10 End-to-End System Design Scenarios & CS Foundations:**
- **[System Design Handbook](/system-design/)** — **10 end-to-end architecture scenarios**: Enterprise Design System, 100k-Row Virtualized Table, Chunked Resumable Upload, Collaborative Rich-Text Editor, Streaming AI & Tool-Calling UI, Multi-Tenant Webhook & Reconciliation Platform, ACL-Aware Enterprise RAG & Eval, Legacy FDE Integration Gateway, **[Sandboxed Coding Agent Harness](/system-design/#coding-agent-harness)**, and **[Local-First Sync Engine](/system-design/#local-first-sync)**.
- **[CS Foundations](/guide/foundation)** — Operating systems (processes, threads, synchronization), networking (DNS, TCP/QUIC, HTTP/2 & HTTP/3, TLS 1.3), algorithms & data structures, compilers, and database internals.

**Study Links:** [Coding Lab Overview](/coding/) · [System Design Handbook](/system-design/) · [CS Foundations Chapter](/guide/foundation) · [Interactive Study Hub](/en/practice/)

---

## Handoff: Study Hub & Interview Compass

Use **Interview Book** and **Interview Compass** cleanly across their MECE boundary:

1. **Close Technical Gaps Here (`Interview Book`)**: Audit all 6 domains in the [Interactive Study Hub](/en/practice/) (`Unstarted` → `Reviewing` → `Mastered`), drill the coding/debugging labs, and review [Engineer Growth Stages](/team/Stages) and [Team Management Notes](/team/Team) for role scope context.
2. **Calibrate Behavioral Evidence in [`Interview Compass`](https://liyuk.github.io/interview-compass/en/)**: Switch to Interview Compass to examine hiring intent, level expectations (Junior through Staff/EM), and 1–4 behavioral evidence anchors—translating your own project decisions, ownership boundaries, and tradeoffs into clear evidence without canned scripts.
