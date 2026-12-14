# Interview Book

[简体中文](./README.md) · English

[![CI](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/ci.yml)
[![Deploy](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/deploy.yml)
[![Link Check](https://github.com/Liyuk/Interview-Book/actions/workflows/link-check.yml/badge.svg)](https://github.com/Liyuk/Interview-Book/actions/workflows/link-check.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-3eaf7c.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178c6.svg)](https://www.typescriptlang.org/)
[![VitePress 1.6](https://img.shields.io/badge/VitePress-1.6-646cff.svg)](https://vitepress.dev/)

> Open-source engineering knowledge base, runnable TypeScript labs, end-to-end system designs, and interactive Study Hub for **Full-Stack, AI Systems, and Forward Deployed Engineers (FDE)**.

**[Live Docs](https://liyuk.github.io/Interview-Book/)** · **[English Portal](https://liyuk.github.io/Interview-Book/en/)** · **[Study Hub](https://liyuk.github.io/Interview-Book/en/practice/)** · **[Discussions](https://github.com/Liyuk/Interview-Book/discussions)** · **[Interview Compass](https://liyuk.github.io/interview-compass/en/)**

---

## Previews

[![Interview Book English Portal](.github/assets/home-en.png)](https://liyuk.github.io/Interview-Book/en/)

*English documentation portal with role quick-starts, MECE 6-domain curriculum, hands-on labs, and Interview Compass boundary.*

[![Interactive Study Hub](.github/assets/study-hub-en.png)](https://liyuk.github.io/Interview-Book/en/practice/)

*Interactive Study Hub: 6-Domain Mastery Strip, Role Tracks, 🎯 Active Recall Drill, URL query state sync, and direct `#section` anchors.*

---

## Key Highlights

Built to replace fragmented search noise with durable computer science fundamentals and modern production rigor:

- **316 Indexed Topics × 6 MECE Domains × Role Tracks**: Mutually exclusive, collectively exhaustive curriculum with live per-domain mastery progress bars and 1-click role tracks (**Full-Stack**, **AI Systems**, **FDE**, **High-Leverage Sprint**).
- **45+ Collapsible `<AnswerReveal>` Trade-Off Cards + In-Chapter Checklists**: Every core chapter section embeds compact decision matrices and pitfalls, plus an expandable inline checklist synced across tabs.
- **8 CLI-Runnable TypeScript Coding Labs + Live Debugging Playbook**: All 8 TypeScript labs bundle zero-network `node:assert/strict` tests extracted and executed directly from Markdown via `npm run lab -- <slug>` and `npm run test:labs`.
- **10 End-to-End System Designs**: Full `Client -> API/Auth -> Storage/Queue -> AI/Integration -> Observability` architecture playbooks, including Coding Agent Harness and Local-First Sync Engine.
- **Active Recall Drill + `#section` Deep-Linking + JSON Backup**: Randomized priority drill (**Reviewing** → **Unstarted**), URL-synced filters, and purely local `localStorage` persistence with JSON export/import.
- **Strict TypeScript + Audits + Vitest + Executable Docs CI**: Deterministic catalog generation (`generate:catalog`), Markdown/link audits (`audit:content` / `audit:links`), Vitest contract tests, and CI verification of every runnable Markdown lab.

---

## MECE 6-Domain Curriculum

| Domain | Core Coverage | Entry |
| --- | --- | --- |
| **1. Client & Modern Web** | HTML5/ARIA, CSS Grid/Container Queries, JS internals, TypeScript type system, React 18/19 Compiler, Vue 3, Meta-Frameworks | [Basic](docs/guide/basic.md) · [Advanced](docs/guide/advanced.md) · [Framework](docs/guide/framework.md) |
| **2. Backend, API & Data** | REST/GraphQL/tRPC, Durable Execution, Passkeys/OAuth 2.1/RLS, PG unified stack & Local-First sync, Outbox & resilience | [Backend, API & Data](docs/guide/backend-data.md) |
| **3. Engineering, Cloud & Reliability** | Vite/Monorepo, Node 24 runtime, testing pyramid, RUM/CWV, multi-stage Docker, Edge/Serverless, SLI/SLO & OpenTelemetry | [Engineering](docs/guide/engineering.md) · [Architecture](docs/guide/architecture.md) |
| **4. AI Systems & Agents** | Streaming Agentic UI/WebRTC, Hybrid RAG & ACLs, MCP/Skills & Coding Agent Harness, Prompt Caching & sandbox security | [AI Systems & Agents](docs/guide/ai-systems.md) |
| **5. Forward Deployed Engineering (FDE)** | Legacy integration & BYOK/ZDR air-gapped deployments, dual-layer anti-hallucination & cold-start Golden Eval, Live Debugging | [Forward Deployed Engineering](docs/guide/fde.md) |
| **6. Coding, System Design & CS Foundations** | 9 practical labs (8 CLI-runnable TS + 1 live debugging playbook), 10 system designs, CS theory, deep dives & team notes | [Coding](docs/coding/index.md) · [System Design](docs/system-design/index.md) · [Foundation](docs/guide/foundation.md) · [Team](docs/guide/team.md) |

Additional portals: [English Portal](docs/en/index.md) · [English 6-Domain Roadmap](docs/en/guide/roadmap.md) · [English Study Hub](docs/en/practice/index.md) · [Guide Overview](docs/guide/index.md) · [Deep-Dive Collection](docs/Collection/Events.md)

---

## 9 Runnable Coding & FDE Labs (`docs/coding/`)

| Lab | Domain | Focus |
| --- | --- | --- |
| [Hybrid RAG, ACL Filtering & Eval Scorer](docs/coding/hybrid-rag-eval.md) | AI Systems | BM25 + Dense vector RRF fusion, pre-filtering tenant ACL checks, Recall@K / MRR evaluation |
| [Durable Workflow & Saga State Machine](docs/coding/durable-workflow.md) | Backend / Distributed | Deterministic event-history replay, step memoization, and reverse Saga compensation |
| [MCP Tool Registry & Sandbox Permission Guard](docs/coding/mcp-sandbox-guard.md) | AI Security | Tool Poisoning / Rug-Pull hash pinning, Confused Deputy defense, and least-privilege execution gate |
| [Idempotent Webhook Handler & Rate Limiter](docs/coding/webhook-idempotency.md) | Backend / FDE | Constant-time HMAC-SHA256 verification, replay window, idempotency state machine, per-tenant token bucket |
| [Abortable Tool-Calling Agent Loop](docs/coding/agent-tool-loop.md) | AI Systems | `AbortSignal` propagation, step/token budgets, schema validation, side-effect approval, backoff retry |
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
| **Core Purpose** | Technical principles, 9 coding & FDE labs, 10 end-to-end system designs, trade-off matrices & study progress tracking | Role expectations, probing intent, behavioral follow-ups, 1–4 evidence anchors, six-step attribution & level calibration |
| **Solution Policy** | **Provides reference implementations, edge-case tests, and trade-off comparisons** | **Intentionally provides no canned answers**, anchoring evaluation in real project evidence and outcomes |

---

## Quickstart & Verification

Requires **Node.js >= 22** (Node 24 recommended via [`.nvmrc`](./.nvmrc)):

```bash
git clone https://github.com/Liyuk/Interview-Book.git
cd Interview-Book
npm ci

# Start local VitePress dev server
npm run dev
```

Verification & executable-lab commands:

```bash
npm run lab -- --list              # List all runnable TypeScript labs extracted from docs/coding/
npm run lab -- mcp-sandbox-guard   # Execute one lab's TypeScript implementation & assertions
npm run test:labs                  # Run all 8 TypeScript coding labs sequentially
npm run generate:catalog           # Regenerate docs/.vitepress/data/catalog.json
npm run typecheck                  # Run TypeScript strict compiler check
npm run audit                      # Run content audit and catalog sync check
npm test                           # Run Vitest unit and contract tests
npm run check                      # Full CI gate (typecheck -> audit -> test -> test:labs -> build)
npm run audit:links                # Check reachability of external URLs
```

---

## Community, Changelog & Contributors

- **Community**: Join [GitHub Discussions](https://github.com/Liyuk/Interview-Book/discussions) for Q&A, study notes, and roadmap ideas, or open an [issue](https://github.com/Liyuk/Interview-Book/issues).
- **Changelog**: See [CHANGELOG.md](./CHANGELOG.md) for release history and notable changes.
- **Contributing**: Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a Pull Request, and follow our [Code of Conduct](./CODE_OF_CONDUCT.md) and [Security Policy](./SECURITY.md).

Thanks to all contributors:
[@liyuk](https://github.com/Liyuk) · [@onion](https://github.com/dcy0701) · [@heaven](https://github.com/NE-SmallTown) · [@Tristan](https://github.com/Troland) · [@张庆东](https://github.com/q986171791) · [@moyu](https://github.com/moyuling)

## License

Released under the [MIT License](./LICENSE).
