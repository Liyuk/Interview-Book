---
title: Learning Roadmap
---

# Full-Stack, AI Systems & FDE Learning Roadmap

This roadmap organizes modern **Full-Stack, AI Systems, and Forward Deployed Engineering (FDE)** preparation into **6 Mutually Exclusive, Collectively Exhaustive (MECE) Domains**. Use it as a diagnostic checklist: audit each domain's checkpoints, mark your confidence in the [Interactive Study Hub](/en/practice/), and jump into the linked deep-dive modules wherever you spot a gap.

---

## Domain 1: Client & Modern Web

Durable mastery of browser mechanics, JavaScript/TypeScript execution, and modern rendering architectures eliminates entire classes of UI, performance, and state bugs.

**Key Checkpoints:**
- **HTML5 Semantics, Accessibility & CSS**: Landmark elements, keyboard navigation, ARIA discipline, cascade layers, BFC, stacking contexts, Flexbox/Grid, and Container Queries (`@container`).
- **Browser Storage & HTTP Semantics**: Cookies (`HttpOnly`, `SameSite`, `Secure`), `localStorage`/`IndexedDB`, Cache-Control, `ETag`/304 revalidation, and CORS preflight (`OPTIONS`).
- **Deep JavaScript & TypeScript**: Lexical environments, closures, `this`/prototypes, microtasks vs. macrotasks, V8 memory/GC, discriminated unions, narrowing, generics, mapped/conditional types, and strict boundary modeling.
- **Modern Frameworks & Runtimes**: React 18/19 Fiber reconciliation, Transitions/Suspense, and React Server Components (RSC); Vue 3 `Proxy` reactivity; CSR/SSR/SSG/Islands architectures; Node.js & Edge worker constraints.

**Study Links:** [Basic Chapter](/guide/basic) · [Advanced & TS Chapter](/guide/advanced) · [Framework Chapter](/guide/framework) · [Events Deep-Dive](/Collection/Events) · [Interactive Study Hub](/en/practice/)

---

## Domain 2: Backend, APIs, Auth & Data Layer

Full-Stack and FDE engineers own the contract between UI, APIs, security boundaries, and persistent data—preventing race conditions, silent corruption, and authorization leaks.

**Key Checkpoints:**
- **API Contracts & Protocol Design**: REST resource modeling, GraphQL query boundaries, gRPC/tRPC type-safe RPC, cursor vs. offset pagination, schema versioning, rate limiting, and idempotency keys.
- **Authentication, Authorization & Multi-Tenancy**: OAuth 2.1, OIDC, session cookies vs. JWT revocation, RBAC/ABAC policy enforcement, CSRF protection, and tenant-scoped data isolation.
- **Data Modeling & Transaction Consistency**: Relational schema design, B-Tree vs. LSM-Tree indexes, ACID isolation levels (Read Committed, Repeatable Read, Serializable), optimistic vs. pessimistic locking, and N+1 query elimination.
- **Distributed State & Architecture Boundaries**: Cache-aside/write-through patterns, cache stampede/penetration mitigation, transactional outbox, webhook retries, and clean domain layering.

**Study Links:** [Backend & Data Chapter](/guide/backend-data) · [Architecture Chapter](/guide/architecture) · [Interactive Study Hub](/en/practice/)

---

## Domain 3: Engineering, Cloud & Observability

Production velocity depends on deterministic builds, automated quality gates, safe cloud rollouts, and end-to-end telemetry from browser interactions to backend traces.

**Key Checkpoints:**
- **Build Toolchains & Monorepos**: Native ESM, Vite dev server vs. Rollup/Rolldown bundling, tree-shaking, code splitting, and workspace dependency governance.
- **Testing Pyramids & CI/CD Gates**: Unit/contract tests (Vitest), end-to-end browser verification (Playwright), type checking, automated audits, and trunk-based CI pipelines.
- **Cloud & Deployment Primitives**: Containers, serverless/Edge runtime budgets, environment configuration, zero-downtime blue-green/canary rollouts, and feature flag kill switches.
- **Observability & Core Web Vitals**: Structured logging, distributed OpenTelemetry traces (`traceparent`), SLI/SLO error budgets, and optimizing LCP, INP, and CLS alongside backend p95/p99 latency.

**Study Links:** [Engineering Chapter](/guide/engineering) · [Interactive Study Hub](/en/practice/)

---

## Domains 4 & 5: AI Systems & Forward Deployed Engineering {#ai-and-fde}

Building real AI products and deploying them into messy enterprise environments requires both deep LLM/agent engineering and field-tested customer integration discipline.

### Domain 4: AI Systems, RAG & Agentic Architecture

**Key Checkpoints:**
- **LLM Serving & Streaming Interfaces**: Fetch `ReadableStream` and SSE token streaming, incremental Markdown/code rendering, request cancellation (`AbortController`), structured JSON outputs, and latency/token cost budgeting.
- **Retrieval-Augmented Generation (RAG)**: Document chunking strategies, hybrid retrieval (dense embeddings + BM25), reranking, metadata filtering, and citation grounding to verify answers against sources.
- **Agentic Workflows & Tool Loops**: Multi-step tool-calling state machines, human-in-the-loop approval gates, bounded retries, loop/budget termination, and sandboxed tool execution.
- **Evaluation & Guardrails**: Golden evaluation datasets, offline/online regression evals, hallucination and retrieval precision/recall metrics, prompt injection defense, and PII redaction.

**Study Links:** [AI Systems Chapter](/guide/ai-systems) · [Interactive Study Hub](/en/practice/)

### Domain 5: Forward Deployed Engineering (FDE) & Enterprise Integration

**Key Checkpoints:**
- **Ambiguous Problem Framing**: Translating unstructured customer pain points into concrete technical specs, measurable success criteria, and fast time-to-value milestones.
- **Messy Data & Legacy Integration**: Adapting to inconsistent customer schemas, rate-limited vendor APIs, batch ETL vs. webhook reconciliation, and graceful handling of partial failures.
- **Production Hardening & Compliance**: Enterprise SSO/SAML integration, tenant isolation, audit trails, fallback degradation when upstream models or APIs fail, and clear runbooks.
- **Field-to-Platform Leverage**: Delivering customer-specific integrations rapidly while abstracting recurring patterns back into reusable core platform primitives.

**Study Links:** [FDE Chapter](/guide/fde) · [Interactive Study Hub](/en/practice/)

---

## Domain 6: Practical Coding, Live Debugging & End-to-End System Design

Apply domains 1–5 under realistic interview constraints: clean code under time pressure, systematic root-cause debugging, end-to-end architecture design, and CS first principles.

**Coding & Live Debugging Labs:**
- **[Webhook Idempotency](/coding/webhook-idempotency)** — Deduplication keys, signature verification, atomic state transitions, and safe retry handling.
- **[Agent Tool Loop](/coding/agent-tool-loop)** — Bounded tool execution, schema validation, error recovery, cancellation, and structured step tracing.
- **[Live Debugging Triage](/coding/live-debugging)** — Systematic reproduction, log/trace correlation, memory/concurrency diagnosis, and minimal-risk hotfix verification.
- **[45-Minute In-Memory File Manager](/coding/file-manager)** — Timed machine-test simulation testing tree/path modeling, permissions, and clean state encapsulation.
- **[Async Concurrency Pool, Promise & Retry](/coding/async-and-promise)** — Bounded worker queues, exponential backoff with jitter, cancellation, and `Promise.allSettled` orchestration.
- **[Fisher–Yates Shuffle](/coding/shuffle)** — Unbiased in-place permutation, uniformity proof, and off-by-one pitfalls.
- **[EventEmitter / Pub-Sub](/Collection/Events)** — Implementing `on`, `once`, `off`, and `emit` safely without listener mutation bugs during dispatch.

**End-to-End System Design & CS Foundations:**
- **[System Design Handbook](/system-design/)** — End-to-end architecture scenarios spanning multi-tenant AI/RAG platforms, streaming interfaces, resumable chunked uploads, collaborative editors, design systems, and virtual scrolling.
- **[CS Foundations](/guide/foundation)** — Operating systems (processes, threads, synchronization), networking (DNS, TCP/QUIC, HTTP/2 & HTTP/3, TLS 1.3), algorithms & data structures, compilers, and database internals.

**Study Links:** [Coding Lab Overview](/coding/) · [System Design Handbook](/system-design/) · [CS Foundations Chapter](/guide/foundation) · [Interactive Study Hub](/en/practice/)

---

## Handoff: Study Hub & Interview Compass

Use **Interview Book** and **Interview Compass** cleanly across their MECE boundary:

1. **Close Technical Gaps Here (`Interview Book`)**: Audit all 6 domains in the [Interactive Study Hub](/en/practice/) (`Unstarted` → `Reviewing` → `Mastered`), drill the coding/debugging labs, and review [Engineer Growth Stages](/team/Stages) and [Team Management Notes](/team/Team) for role scope context.
2. **Calibrate Behavioral Evidence in [`Interview Compass`](https://liyuk.github.io/interview-compass/en/)**: Switch to Interview Compass to examine hiring intent, level expectations (Junior through Staff/EM), and 1–4 behavioral evidence anchors—translating your own project decisions, ownership boundaries, and tradeoffs into clear evidence without canned scripts.
