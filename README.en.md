# Interview Book

[![CI](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml)
[![Deploy](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-3eaf7c.svg)](./LICENSE)
[![VitePress](https://img.shields.io/badge/Built%20with-VitePress%201.6-646cff.svg)](https://vitepress.dev/)

> Engineering knowledge base, 9 hands-on coding & FDE labs, 10 end-to-end system designs, and interactive Study Hub for **Full-Stack, AI Systems, and Forward Deployed Engineers (FDE)** (v2.0).

**[Live Documentation](https://liyuk.github.io/Interview-Book/)** · **[English Portal](https://liyuk.github.io/Interview-Book/en/)** · **[Interactive Study Hub](https://liyuk.github.io/Interview-Book/practice/)** · **[Interview Compass](https://liyuk.github.io/interview-compass/en/)** · **[简体中文 README](./README.md)**

---

## Mission & 2026 Depth Upgrades

Originally curated in 2018 to eliminate fragmented search noise, **Interview Book** helps engineers structure foundational knowledge, build real-world implementation rigor, and sharpen architectural trade-off judgment.

Version 2.0 and its 2026 depth upgrade establish a unified **Full-Stack · AI Systems · FDE** engineering handbook:

- **MECE 6-Domain Curriculum Aligned with 2026 Engineering**: Retired obsolete topics and aligned the handbook with modern production engineering—**React 19 Compiler**, **Node 24**, **Durable Execution**, **Local-First Sync**, **MCP / Agent Skills**, **Coding Agent Harness**, and **Enterprise AI FDE**.
- **Collapsible Quick-Reference & Trade-Off Cards (`<AnswerReveal>`)**: Every core chapter section now embeds a compact, high-density quick-reference card featuring decision matrices, SQL/architecture patterns, and production pitfalls—keeping each chapter self-contained without cluttering the question index.
- **9 Executable Coding & FDE Labs + 10 End-to-End System Designs**: Expanded with **Hybrid RAG, ACL Filtering & Eval Scorer**, **Durable Workflow Engine & Saga Compensation**, and **MCP Tool Registry & Sandbox Guard**, alongside **Coding Agent Harness** and **Local-First Sync Engine** system designs.
- **Precise Section Anchor Routing in Study Hub**: Every `##` section carries an explicit ASCII `{#slug}` anchor so the Vue 3 + TypeScript Study Hub jumps directly to the exact section, alongside category/difficulty/mastery filtering and JSON import/export.
- **Automated Engineering Quality Gates**: Deterministic catalog generation, content/link auditing CLI, Vitest test suite, and GitHub Actions CI/CD deployment.

---

## MECE 6-Domain Curriculum

| Domain | Core Coverage | Entry |
| --- | --- | --- |
| **1. Client & Modern Web** | HTML5/ARIA, CSS Grid/Container Queries, JS internals, TypeScript type system, React 18/19 Compiler, Vue 3, Meta-Frameworks | [Basic](docs/guide/basic.md) · [Advanced](docs/guide/advanced.md) · [Framework](docs/guide/framework.md) |
| **2. Backend, API & Data** | REST/GraphQL/tRPC, Durable Execution, Passkeys/OAuth 2.1/RLS, PG unified stack & Local-First sync, Outbox & resilience | [Backend, API & Data](docs/guide/backend-data.md) |
| **3. Engineering, Cloud & Reliability** | Vite/Monorepo, Node 24 runtime, testing pyramid, RUM/CWV, multi-stage Docker, Edge/Serverless, SLI/SLO & OpenTelemetry | [Engineering](docs/guide/engineering.md) · [Architecture](docs/guide/architecture.md) |
| **4. AI Systems & Agents** | Streaming Agentic UI/WebRTC, Hybrid RAG & ACLs, MCP/Skills & Coding Agent Harness, Prompt Caching & sandbox security | [AI Systems & Agents](docs/guide/ai-systems.md) |
| **5. Forward Deployed Engineering (FDE)** | Legacy integration & BYOK/ZDR air-gapped deployments, dual-layer anti-hallucination & cold-start Golden Eval, Live Debugging | [Forward Deployed Engineering](docs/guide/fde.md) |
| **6. Coding, System Design & CS Foundations** | 9 hands-on labs, 10 end-to-end system designs, OS/Network/Algorithms/Compilers/Distributed theory, deep dives & team growth | [Coding](docs/coding/index.md) · [System Design](docs/system-design/index.md) · [Foundation](docs/guide/foundation.md) · [Team](docs/guide/team.md) |

Additional portals: [Guide Overview](docs/guide/index.md) · [Study Hub](docs/practice/index.md) · [Deep-Dive Collection](docs/Collection/Events.md) · [English Docs](docs/en/index.md)

---

## 9 Coding & FDE Labs (`docs/coding/`)

| Lab | Domain | Focus |
| --- | --- | --- |
| [Hybrid RAG, ACL Filtering & Eval Scorer](docs/coding/hybrid-rag-eval.md) | AI Systems | BM25 + Dense vector RRF fusion, pre-filtering tenant ACL checks, Recall@K / MRR evaluation |
| [Durable Workflow & Saga State Machine](docs/coding/durable-workflow.md) | Backend / Distributed | Deterministic event-history replay, step memoization, and reverse Saga compensation |
| [MCP Tool Registry & Sandbox Permission Guard](docs/coding/mcp-sandbox-guard.md) | AI Security | Tool Poisoning / Rug-Pull hash pinning, Confused Deputy defense, and least-privilege execution gate |
| [Idempotent Webhook Handler & Rate Limiter](docs/coding/webhook-idempotency.md) | Backend / FDE | Constant-time HMAC-SHA256 verification, replay window, idempotency state machine, per-tenant token bucket |
| [Abortable Tool-Calling Agent Loop](docs/coding/agent-tool-loop.md) | AI Systems | `AbortSignal` propagation, step/token budgets, Zod/schema validation, side-effect approval, backoff retry |
| [FDE Live Debugging Scenarios](docs/coding/live-debugging.md) | FDE | Proxy header & SSO redirect loops, SSE buffering & disconnect cost leaks, concurrent webhook double-crediting |
| [In-Memory File Manager](docs/coding/file-manager.md) | Systems / Modeling | Tree VFS modeling, navigation history stack, cursors, and prefix/inverted-index search |
| [Async Concurrency & Retry Control](docs/coding/async-and-promise.md) | Runtime / Async | Bounded concurrency pool, cancellation, exponential backoff with jitter |
| [Fisher–Yates Shuffle](docs/coding/shuffle.md) | Algorithms | Unbiased permutation proof, in-place swap, and Monte Carlo distribution verification |

---

## 10 End-to-End System Designs (`docs/system-design/`)

Covers Design Systems, 100k-Row Virtual Tables, Multipart Resumable Uploads, CRDT Collaborative Editing, Streaming AI Chat, Multi-Tenant Webhook Delivery, ACL-Aware RAG, FDE Integration Gateways, plus **[Coding Agent Harness](docs/system-design/index.md#coding-agent-harness)** and **[Local-First Sync Engine](docs/system-design/index.md#local-first-sync)** (full index at [System Design](docs/system-design/index.md)).

---

## MECE Split with Interview Compass

**Interview Book** and **[Interview Compass](https://liyuk.github.io/interview-compass/en/)** ([companion guide](docs/guide/interview-compass.md)) are strictly orthogonal:

| Dimension | Interview Book (This Repo) | Interview Compass |
| --- | --- | --- |
| **Core Purpose** | Technical principles, 9 executable coding & FDE labs, 10 end-to-end system designs, trade-off matrices & study progress tracking | Role expectations, probing intent, behavioral follow-ups, 1–4 evidence anchors, six-step attribution & level calibration |
| **Solution Policy** | **Provides reference implementations, edge-case tests, and trade-off comparisons** | **Intentionally provides no canned answers**, anchoring evaluation in real project evidence and outcomes |

---

## Engineering Stack & Quickstart

- **Stack**: VitePress 1.6 + Vue 3 + TypeScript (strict) + Vitest + GitHub Actions.
- **Deterministic Catalog (`scripts/generate-catalog.ts`)**: Indexes `docs/guide/*.md` (skipping collapsed `<AnswerReveal>` content and resolving explicit `{#slug}` anchors), `docs/coding/`, `docs/system-design/`, `docs/Collection/`, and `docs/team/` into `docs/.vitepress/data/catalog.json`, verified by `npm run audit`.
- **Content & Link Auditor (`scripts/audit-content.ts`)**: Enforces YAML frontmatter titles, HTTPS links, valid internal/image references, zero unclosed Markdown links, and zero orphan pages.

Requires **Node.js >= 22** (Node 24 recommended via [`.nvmrc`](./.nvmrc)):

```bash
git clone https://github.com/Liyuk/Interview-Book.git
cd Interview-Book
npm ci

# Start local VitePress dev server
npm run dev
```

Verification commands:

```bash
npm run generate:catalog  # Regenerate docs/.vitepress/data/catalog.json
npm run typecheck         # Run TypeScript compiler check
npm run audit             # Run content audit and catalog sync check
npm test                  # Run Vitest unit and contract tests
npm run check             # Full CI gate (typecheck -> audit -> test -> build)
npm run audit:links       # Check reachability of external URLs
```

---

## Contributing & Contributors

Contributions are warmly welcomed! Please check [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a Pull Request or filing an [issue](https://github.com/Liyuk/Interview-Book/issues).

Thanks to all contributors:
[@liyuk](https://github.com/Liyuk) · [@onion](https://github.com/dcy0701) · [@heaven](https://github.com/NE-SmallTown) · [@Tristan](https://github.com/Troland) · [@张庆东](https://github.com/q986171791) · [@moyu](https://github.com/moyuling)

## License

Released under the [MIT License](./LICENSE).
